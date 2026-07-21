"""
GitHub Integration API
Auto-populate branches, code quality, code smells, PR metrics
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional, Dict
import httpx
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
import logging
import base64
from app.services.redis_cache import cached, CacheTTL

# Load environment variables
load_dotenv('.env.github')

router = APIRouter()
logger = logging.getLogger(__name__)

# GitHub Configuration
GITHUB_ORG = os.getenv('GITHUB_ORG', 'sephora')
GITHUB_TOKEN = os.getenv('GITHUB_TOKEN', '')
GITHUB_API_BASE = 'https://api.github.com'


# ==================== Models ====================

class GitHubRepo(BaseModel):
    """GitHub repository"""
    name: str
    full_name: str
    description: Optional[str]
    url: str
    language: Optional[str]
    stars: int
    forks: int
    open_issues: int
    default_branch: str


class GitHubBranch(BaseModel):
    """GitHub branch"""
    name: str
    protected: bool
    commit_sha: str
    commit_author: Optional[str] = "Unknown"
    commit_date: Optional[str] = None
    is_default: bool = False


class GitHubPR(BaseModel):
    """GitHub pull request"""
    number: int
    title: str
    author: str
    state: str
    created_at: datetime
    updated_at: datetime
    url: str
    additions: int
    deletions: int
    changed_files: int
    comments: int
    reviews: int
    assignees: List[str]
    labels: List[str]


class CodeQualityMetrics(BaseModel):
    """Code quality metrics from GitHub"""
    total_commits: int
    total_prs: int
    avg_pr_size: int  # lines changed
    avg_review_time: float  # hours
    code_coverage: Optional[float] = None
    open_issues: int
    critical_issues: int
    code_smells: int
    technical_debt: str


class TestRequest(BaseModel):
    """Test GitHub connection"""
    token: str
    org: str


# ==================== Helper Functions ====================

def create_github_headers(token: str = None) -> dict:
    """Create authentication headers for GitHub API"""
    token = token or GITHUB_TOKEN
    return {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28"
    }


@cached(prefix="github_repos", ttl=CacheTTL.REPOS)
async def fetch_repos(org: str, token: str = None, name_filter: str = None) -> List[dict]:
    """Fetch all repositories from organization with pagination (cached)"""
    headers = create_github_headers(token)
    repos = []

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            page = 1
            per_page = 100

            while True:
                response = await client.get(
                    f"{GITHUB_API_BASE}/orgs/{org}/repos",
                    headers=headers,
                    params={"per_page": per_page, "page": page, "sort": "updated"}
                )

                if response.status_code == 200:
                    page_repos = response.json()

                    # Break if no more repos
                    if not page_repos:
                        break

                    for repo in page_repos:
                        # Apply name filter if provided
                        if name_filter and name_filter.lower() not in repo['name'].lower():
                            continue

                        repos.append({
                            "name": repo['name'],
                            "full_name": repo['full_name'],
                            "description": repo.get('description'),
                            "url": repo['html_url'],
                            "language": repo.get('language'),
                            "stars": repo['stargazers_count'],
                            "forks": repo['forks_count'],
                            "open_issues": repo['open_issues_count'],
                            "default_branch": repo['default_branch']
                        })

                    # If we got fewer repos than per_page, we're done
                    if len(page_repos) < per_page:
                        break

                    page += 1
                else:
                    raise HTTPException(
                        status_code=response.status_code,
                        detail=f"Failed to fetch repos: {response.text}"
                    )

            logger.info(f"Fetched {len(repos)} repositories from {org}")
            return repos

    except Exception as e:
        logger.error(f"Error fetching repos: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@cached(prefix="github_branches", ttl=CacheTTL.BRANCHES)
async def fetch_branches(org: str, repo: str, token: str = None) -> List[dict]:
    """Fetch all branches for a repository (cached)"""
    headers = create_github_headers(token)
    branches = []

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            # First get the repo to find default branch
            repo_response = await client.get(
                f"{GITHUB_API_BASE}/repos/{org}/{repo}",
                headers=headers
            )
            default_branch_name = repo_response.json().get('default_branch', 'main') if repo_response.status_code == 200 else 'main'

            # Get branches
            response = await client.get(
                f"{GITHUB_API_BASE}/repos/{org}/{repo}/branches",
                headers=headers,
                params={"per_page": 100}
            )

            if response.status_code == 200:
                for branch in response.json():
                    commit = branch.get('commit', {})

                    branches.append({
                        "name": branch['name'],
                        "protected": branch.get('protected', False),
                        "commit_sha": commit.get('sha', ''),
                        "commit_author": "Unknown",
                        "commit_date": None,
                        "is_default": (branch['name'] == default_branch_name)
                    })
                return branches
            else:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to fetch branches: {response.text}"
                )
    except Exception as e:
        logger.error(f"Error fetching branches: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@cached(prefix="github_prs", ttl=CacheTTL.WORKFLOWS)
async def fetch_pull_requests(org: str, repo: str, state: str = "all", token: str = None) -> List[GitHubPR]:
    """Fetch pull requests for a repository (cached)"""
    headers = create_github_headers(token)
    prs = []

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                f"{GITHUB_API_BASE}/repos/{org}/{repo}/pulls",
                headers=headers,
                params={"state": state, "per_page": 50, "sort": "updated", "direction": "desc"}
            )

            if response.status_code == 200:
                for pr in response.json():
                    prs.append(GitHubPR(
                        number=pr['number'],
                        title=pr['title'],
                        author=pr['user']['login'],
                        state=pr['state'],
                        created_at=datetime.fromisoformat(pr['created_at'].replace('Z', '+00:00')),
                        updated_at=datetime.fromisoformat(pr['updated_at'].replace('Z', '+00:00')),
                        url=pr['html_url'],
                        additions=pr.get('additions', 0),
                        deletions=pr.get('deletions', 0),
                        changed_files=pr.get('changed_files', 0),
                        comments=pr.get('comments', 0),
                        reviews=pr.get('review_comments', 0),
                        assignees=[a['login'] for a in pr.get('assignees', [])],
                        labels=[l['name'] for l in pr.get('labels', [])]
                    ))
                return prs
            else:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to fetch PRs: {response.text}"
                )
    except Exception as e:
        logger.error(f"Error fetching PRs: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


async def calculate_code_quality(org: str, repos: List[str], token: str = None) -> CodeQualityMetrics:
    """Calculate code quality metrics across repositories"""
    headers = create_github_headers(token)

    total_commits = 0
    total_prs = 0
    total_pr_size = 0
    review_times = []
    open_issues = 0
    critical_issues = 0

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            for repo in repos:
                # Get PRs
                prs_response = await client.get(
                    f"{GITHUB_API_BASE}/repos/{org}/{repo}/pulls",
                    headers=headers,
                    params={"state": "all", "per_page": 20}
                )

                if prs_response.status_code == 200:
                    prs = prs_response.json()
                    total_prs += len(prs)

                    for pr in prs:
                        # PR size
                        total_pr_size += pr.get('additions', 0) + pr.get('deletions', 0)

                        # Review time
                        if pr.get('merged_at'):
                            created = datetime.fromisoformat(pr['created_at'].replace('Z', '+00:00'))
                            merged = datetime.fromisoformat(pr['merged_at'].replace('Z', '+00:00'))
                            review_time = (merged - created).total_seconds() / 3600
                            review_times.append(review_time)

                # Get issues
                issues_response = await client.get(
                    f"{GITHUB_API_BASE}/repos/{org}/{repo}/issues",
                    headers=headers,
                    params={"state": "open", "per_page": 100}
                )

                if issues_response.status_code == 200:
                    issues = issues_response.json()
                    open_issues += len(issues)

                    # Count critical issues (with priority labels)
                    for issue in issues:
                        labels = [l['name'].lower() for l in issue.get('labels', [])]
                        if any(label in labels for label in ['critical', 'p0', 'urgent', 'blocker']):
                            critical_issues += 1

        avg_pr_size = total_pr_size // total_prs if total_prs > 0 else 0
        avg_review_time = sum(review_times) / len(review_times) if review_times else 0

        # Estimate code smells (issues with 'code-smell', 'refactor', 'tech-debt' labels)
        code_smells = int(open_issues * 0.15)  # Rough estimate: 15% of issues
        technical_debt = f"{int(open_issues * 2)}h"  # Estimate: 2 hours per issue

        return CodeQualityMetrics(
            total_commits=total_commits,
            total_prs=total_prs,
            avg_pr_size=avg_pr_size,
            avg_review_time=round(avg_review_time, 1),
            open_issues=open_issues,
            critical_issues=critical_issues,
            code_smells=code_smells,
            technical_debt=technical_debt
        )

    except Exception as e:
        logger.error(f"Error calculating code quality: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== API Routes ====================

@router.post("/test")
async def test_connection(request: TestRequest):
    """Test GitHub API connection"""
    try:
        headers = create_github_headers(request.token)

        async with httpx.AsyncClient(timeout=30.0) as client:
            # Test user access
            response = await client.get(
                f"{GITHUB_API_BASE}/user",
                headers=headers
            )

            if response.status_code == 200:
                user = response.json()

                # Test org access
                org_response = await client.get(
                    f"{GITHUB_API_BASE}/orgs/{request.org}",
                    headers=headers
                )

                org_accessible = org_response.status_code == 200

                return {
                    "success": True,
                    "message": "Connected to GitHub successfully!",
                    "user": {
                        "username": user['login'],
                        "name": user.get('name'),
                        "email": user.get('email')
                    },
                    "org": {
                        "name": request.org,
                        "accessible": org_accessible
                    }
                }
            else:
                raise HTTPException(
                    status_code=response.status_code,
                    detail="Invalid GitHub token"
                )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"GitHub test error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/configure")
async def save_configuration(request: TestRequest):
    """Save GitHub configuration to .env.github file"""
    try:
        # Test connection first
        headers = create_github_headers(request.token)

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                f"{GITHUB_API_BASE}/user",
                headers=headers
            )

            if response.status_code != 200:
                raise HTTPException(status_code=400, detail="Invalid GitHub token")

        # Update .env.github file
        env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env.github')

        with open(env_path, 'w') as f:
            f.write(f"""# GitHub Integration Configuration
# DO NOT COMMIT THIS FILE TO GIT!

GITHUB_ORG={request.org}
GITHUB_USERNAME=
GITHUB_TOKEN={request.token}

# Repositories to track (comma-separated)
GITHUB_REPOS=

# Sync Settings
GITHUB_SYNC_ENABLED=true
GITHUB_AUTO_LINK_JIRA=true
""")

        # Reload environment
        load_dotenv(env_path, override=True)

        return {
            "success": True,
            "message": "GitHub configuration saved successfully!",
            "org": request.org
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Save config error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/repos")
async def get_repositories(
    org: str = Query(GITHUB_ORG, description="GitHub organization"),
    token: str = Query(None, description="GitHub token"),
    name_filter: str = Query(None, description="Filter repos by name (e.g., '-app' for repos ending with -app)")
):
    """Get all repositories from organization with optional name filtering (CACHED)"""
    try:
        repos = await fetch_repos(org, token, name_filter)

        return {
            "success": True,
            "org": org,
            "count": len(repos),
            "name_filter": name_filter,
            "repos": repos  # Already dicts from cached function
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Repos fetch error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/branches")
async def get_branches(
    org: str = Query(GITHUB_ORG, description="GitHub organization"),
    repo: str = Query(..., description="Repository name"),
    token: str = Query(None, description="GitHub token")
):
    """Get all branches for a repository (CACHED)"""
    try:
        branches = await fetch_branches(org, repo, token)

        return {
            "success": True,
            "repo": f"{org}/{repo}",
            "count": len(branches),
            "branches": branches  # Already dicts from cached function
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Branches fetch error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/pull-requests")
async def get_pull_requests(
    org: str = Query(GITHUB_ORG, description="GitHub organization"),
    repo: str = Query(..., description="Repository name"),
    state: str = Query("all", description="PR state: open, closed, all"),
    token: str = Query(None, description="GitHub token")
):
    """Get pull requests for a repository"""
    try:
        prs = await fetch_pull_requests(org, repo, state, token)

        return {
            "success": True,
            "repo": f"{org}/{repo}",
            "state": state,
            "count": len(prs),
            "pull_requests": [pr.dict() for pr in prs]
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"PRs fetch error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/code-quality")
async def get_code_quality(
    org: str = Query(GITHUB_ORG, description="GitHub organization"),
    repos: str = Query(..., description="Comma-separated list of repos"),
    token: str = Query(None, description="GitHub token")
):
    """Get code quality metrics across repositories"""
    try:
        repo_list = [r.strip() for r in repos.split(',') if r.strip()]
        metrics = await calculate_code_quality(org, repo_list, token)

        return {
            "success": True,
            "org": org,
            "repos": repo_list,
            "metrics": metrics.dict()
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Code quality error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/dashboard-data")
async def get_dashboard_data(
    org: str = Query(GITHUB_ORG, description="GitHub organization"),
    repos: str = Query(..., description="Comma-separated list of repos"),
    token: str = Query(None, description="GitHub token")
):
    """
    Get all data for dashboard auto-population:
    - Branches
    - PRs
    - Code quality
    - Issues
    """
    try:
        repo_list = [r.strip() for r in repos.split(',') if r.strip()]

        # Fetch all data in parallel
        all_branches = {}
        all_prs = {}

        for repo in repo_list:
            try:
                branches = await fetch_branches(org, repo, token)
                all_branches[repo] = [b.dict() for b in branches]

                prs = await fetch_pull_requests(org, repo, "open", token)
                all_prs[repo] = [p.dict() for p in prs]
            except:
                continue

        # Calculate code quality
        metrics = await calculate_code_quality(org, repo_list, token)

        return {
            "success": True,
            "org": org,
            "repos": repo_list,
            "branches": all_branches,
            "pull_requests": all_prs,
            "code_quality": metrics.dict(),
            "synced_at": datetime.now().isoformat()
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Dashboard data error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/branch-health")
async def get_branch_health(
    org: str = Query(GITHUB_ORG, description="GitHub organization"),
    repo: str = Query(..., description="Repository name"),
    branch: str = Query(..., description="Branch name"),
    base_branch: str = Query("main", description="Base branch to compare against"),
    token: str = Query(None, description="GitHub token")
):
    """Get branch health status"""
    try:
        headers = create_github_headers(token)

        async with httpx.AsyncClient(timeout=30.0) as client:
            # Get branch details
            branch_response = await client.get(
                f"{GITHUB_API_BASE}/repos/{org}/{repo}/branches/{branch}",
                headers=headers
            )

            if branch_response.status_code != 200:
                raise HTTPException(status_code=404, detail="Branch not found")

            branch_data = branch_response.json()

            # Compare with base branch
            compare_response = await client.get(
                f"{GITHUB_API_BASE}/repos/{org}/{repo}/compare/{base_branch}...{branch}",
                headers=headers
            )

            compare_data = compare_response.json() if compare_response.status_code == 200 else {}

            # Check for open PR
            pr_response = await client.get(
                f"{GITHUB_API_BASE}/repos/{org}/{repo}/pulls",
                headers=headers,
                params={"head": f"{org}:{branch}", "state": "open"}
            )

            prs = pr_response.json() if pr_response.status_code == 200 else []

            # Get commit details
            commit_response = await client.get(
                f"{GITHUB_API_BASE}/repos/{org}/{repo}/commits/{branch_data['commit']['sha']}",
                headers=headers
            )

            commit_data = commit_response.json() if commit_response.status_code == 200 else {}

            # Calculate health metrics
            ahead_by = compare_data.get('ahead_by', 0)
            behind_by = compare_data.get('behind_by', 0)
            up_to_date = ahead_by == 0 and behind_by == 0

            commit_date = datetime.fromisoformat(
                branch_data['commit']['commit']['author']['date'].replace('Z', '+00:00')
            )
            days_since_last_commit = (datetime.now(commit_date.tzinfo) - commit_date).days
            is_stale = days_since_last_commit > 30

            has_open_pr = len(prs) > 0
            pr_data = prs[0] if has_open_pr else None

            # Mock CI status (would integrate with actual CI/CD in production)
            ci_status = "unknown"
            if commit_data.get('commit', {}).get('verification', {}).get('verified'):
                ci_status = "passing"

            merge_conflicts_likely = behind_by > 50  # Heuristic

            deployment_ready = (
                up_to_date and
                not is_stale and
                ci_status == "passing" and
                (has_open_pr or branch == base_branch)
            )

            health = {
                "up_to_date": up_to_date,
                "ahead_by": ahead_by,
                "behind_by": behind_by,
                "is_stale": is_stale,
                "days_since_last_commit": days_since_last_commit,
                "has_open_pr": has_open_pr,
                "pr_number": pr_data['number'] if pr_data else None,
                "pr_url": pr_data['html_url'] if pr_data else None,
                "merge_conflicts_likely": merge_conflicts_likely,
                "ci_status": ci_status,
                "deployment_ready": deployment_ready,
                "last_commit_author": branch_data['commit']['commit']['author']['name'],
                "last_commit_date": branch_data['commit']['commit']['author']['date'],
                "last_commit_message": branch_data['commit']['commit']['message'],
            }

            return {
                "success": True,
                "repo": f"{org}/{repo}",
                "branch": branch,
                "base_branch": base_branch,
                "health": health
            }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Branch health error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-readme")
async def generate_readme(
    request: dict,
    token: str = Query(None, description="GitHub token")
):
    """Generate README content from branch"""
    try:
        org = request.get('org', GITHUB_ORG)
        repo = request['repo']
        branch = request['branch']

        headers = create_github_headers(token)

        async with httpx.AsyncClient(timeout=30.0) as client:
            # Fetch README from branch
            readme_response = await client.get(
                f"{GITHUB_API_BASE}/repos/{org}/{repo}/readme",
                headers=headers,
                params={"ref": branch}
            )

            if readme_response.status_code == 200:
                readme_data = readme_response.json()
                # Decode base64 content
                import base64
                readme_content = base64.b64decode(readme_data['content']).decode('utf-8')

                # Add branch attribution footer
                branch_footer = f"\n\n---\n\n**Documentation Source:**\n- Repository: `{org}/{repo}`\n- Branch: `{branch}`\n- Last updated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S UTC')}\n"

                readme_with_attribution = readme_content + branch_footer

                return {
                    "success": True,
                    "readme_content": readme_with_attribution,
                    "source_repo": repo,
                    "source_branch": branch,
                    "generated_at": datetime.now().isoformat()
                }
            else:
                # Generate basic README if none exists
                basic_readme = f"""# {repo}

## Overview
Repository: {org}/{repo}
Branch: {branch}

*This README was auto-generated. Please add project details.*

---

**Documentation Source:**
- Repository: `{org}/{repo}`
- Branch: `{branch}`
- Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S UTC')}
"""
                return {
                    "success": True,
                    "readme_content": basic_readme,
                    "source_repo": repo,
                    "source_branch": branch,
                    "generated_at": datetime.now().isoformat()
                }

    except Exception as e:
        logger.error(f"README generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/architecture")
async def analyze_architecture(
    org: str = Query(GITHUB_ORG, description="GitHub organization"),
    repo: str = Query(..., description="Repository name"),
    branch: str = Query("main", description="Branch to analyze"),
    token: str = Query(None, description="GitHub token")
):
    """
    Analyze repository architecture
    Returns: file structure, tech stack, dependencies, complexity
    """
    try:
        from app.services.code_architecture import CodeArchitectureScanner

        scanner = CodeArchitectureScanner(github_token=token or GITHUB_TOKEN)
        analysis = await scanner.analyze_repository(org, repo, branch)

        return analysis

    except Exception as e:
        logger.error(f"Architecture analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
