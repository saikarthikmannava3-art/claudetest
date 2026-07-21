"""
Repository Ping Service - Check repository health and notify owners
"""
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import httpx
from app.core.config import settings
from app.db.session import Session, get_db
from app.services.redis_cache import cache, CacheTTL

router = APIRouter()


class RepositoryPingRequest(BaseModel):
    """Request to ping a repository"""
    repo_full_name: str  # e.g., "Sephora-US-MarTechData/big-data-services-dp-p13n-app"
    check_type: str = "health"  # health, activity, contributors, branches
    notify_owners: bool = False


class RepositoryPingResponse(BaseModel):
    """Response from repository ping"""
    repo_name: str
    status: str  # healthy, stale, inactive, error
    last_commit: Optional[str]
    last_commit_date: Optional[str]
    open_prs: int
    open_issues: int
    branch_count: int
    contributor_count: int
    health_score: int  # 0-100
    warnings: List[str]
    recommendations: List[str]


class BulkPingRequest(BaseModel):
    """Request to ping multiple repositories"""
    repo_pattern: str = "-app"  # Filter pattern
    max_repos: int = 50
    check_type: str = "health"
    notify_owners: bool = False


async def get_github_headers() -> Dict[str, str]:
    """Get GitHub API headers with authentication"""
    return {
        "Authorization": f"token {settings.GITHUB_TOKEN}",
        "Accept": "application/vnd.github.v3+json"
    }


async def check_repository_health(repo_full_name: str) -> Dict[str, Any]:
    """Check repository health metrics"""
    headers = await get_github_headers()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            # Get repository details
            repo_response = await client.get(
                f"https://api.github.com/repos/{repo_full_name}",
                headers=headers
            )

            if repo_response.status_code != 200:
                return {
                    "status": "error",
                    "error": f"Repository not found or inaccessible: {repo_response.status_code}"
                }

            repo_data = repo_response.json()

            # Get recent commits
            commits_response = await client.get(
                f"https://api.github.com/repos/{repo_full_name}/commits",
                headers=headers,
                params={"per_page": 1}
            )
            commits_data = commits_response.json() if commits_response.status_code == 200 else []

            # Get pull requests
            prs_response = await client.get(
                f"https://api.github.com/repos/{repo_full_name}/pulls",
                headers=headers,
                params={"state": "open", "per_page": 100}
            )
            prs_data = prs_response.json() if prs_response.status_code == 200 else []

            # Get branches
            branches_response = await client.get(
                f"https://api.github.com/repos/{repo_full_name}/branches",
                headers=headers,
                params={"per_page": 100}
            )
            branches_data = branches_response.json() if branches_response.status_code == 200 else []

            # Get contributors
            contributors_response = await client.get(
                f"https://api.github.com/repos/{repo_full_name}/contributors",
                headers=headers,
                params={"per_page": 100}
            )
            contributors_data = contributors_response.json() if contributors_response.status_code == 200 else []

            # Calculate health metrics
            last_commit_date = None
            days_since_commit = None

            if commits_data and len(commits_data) > 0:
                last_commit_date = commits_data[0].get("commit", {}).get("author", {}).get("date")
                if last_commit_date:
                    last_commit_datetime = datetime.fromisoformat(last_commit_date.replace("Z", "+00:00"))
                    days_since_commit = (datetime.now(last_commit_datetime.tzinfo) - last_commit_datetime).days

            # Health scoring
            health_score = 100
            warnings = []
            recommendations = []

            # Check commit recency
            if days_since_commit is None:
                health_score -= 30
                warnings.append("No commits found in repository")
            elif days_since_commit > 90:
                health_score -= 20
                warnings.append(f"Repository inactive for {days_since_commit} days")
                recommendations.append("Consider archiving if no longer maintained")
            elif days_since_commit > 30:
                health_score -= 10
                warnings.append(f"No commits in last {days_since_commit} days")

            # Check open PRs
            if len(prs_data) > 10:
                health_score -= 15
                warnings.append(f"{len(prs_data)} open pull requests")
                recommendations.append("Review and merge or close stale PRs")

            # Check open issues
            if repo_data.get("open_issues_count", 0) > 20:
                health_score -= 10
                warnings.append(f"{repo_data.get('open_issues_count')} open issues")
                recommendations.append("Triage and close resolved issues")

            # Check branch count
            if len(branches_data) > 20:
                health_score -= 10
                warnings.append(f"{len(branches_data)} branches - consider cleanup")
                recommendations.append("Delete merged and stale branches")

            # Check contributors
            if len(contributors_data) == 0:
                health_score -= 20
                warnings.append("No contributors found")
            elif len(contributors_data) == 1:
                warnings.append("Single contributor - consider bus factor")
                recommendations.append("Add more team members to repository")

            # Determine status
            status = "healthy"
            if health_score < 50:
                status = "inactive"
            elif health_score < 70:
                status = "stale"
            elif days_since_commit and days_since_commit > 365:
                status = "inactive"

            return {
                "status": status,
                "repo_name": repo_data.get("name"),
                "full_name": repo_data.get("full_name"),
                "last_commit": commits_data[0].get("sha")[:7] if commits_data else None,
                "last_commit_date": last_commit_date,
                "days_since_commit": days_since_commit,
                "open_prs": len(prs_data),
                "open_issues": repo_data.get("open_issues_count", 0),
                "branch_count": len(branches_data),
                "contributor_count": len(contributors_data),
                "health_score": max(0, health_score),
                "warnings": warnings,
                "recommendations": recommendations,
                "description": repo_data.get("description"),
                "language": repo_data.get("language"),
                "stars": repo_data.get("stargazers_count", 0),
                "forks": repo_data.get("forks_count", 0),
                "default_branch": repo_data.get("default_branch"),
                "archived": repo_data.get("archived", False),
            }

    except Exception as e:
        return {
            "status": "error",
            "error": str(e)
        }


async def notify_repository_owners(repo_full_name: str, health_data: Dict[str, Any]):
    """Send notification to repository owners about health status"""
    # TODO: Implement notification via email/Teams
    # For now, just log
    print(f"📧 Would notify owners of {repo_full_name} - Health Score: {health_data.get('health_score')}")

    if health_data.get("status") == "inactive":
        print(f"   ⚠️ Repository is INACTIVE - last commit {health_data.get('days_since_commit')} days ago")

    if health_data.get("warnings"):
        print(f"   Warnings: {', '.join(health_data.get('warnings', []))}")


@router.post("/ping", response_model=RepositoryPingResponse)
async def ping_repository(
    request: RepositoryPingRequest,
    background_tasks: BackgroundTasks
):
    """
    Ping a single repository to check health and activity

    Example:
    ```json
    {
        "repo_full_name": "Sephora-US-MarTechData/big-data-services-dp-p13n-app",
        "check_type": "health",
        "notify_owners": false
    }
    ```
    """
    # Check cache first
    cache_key = f"repo_health:{request.repo_full_name}"
    cached_result = cache.get(cache_key)

    if cached_result:
        print(f"✓ Cache HIT: {cache_key}")
        return cached_result

    print(f"✗ Cache MISS: {cache_key} - Fetching health data")

    # Get health data
    health_data = await check_repository_health(request.repo_full_name)

    if health_data.get("status") == "error":
        raise HTTPException(status_code=404, detail=health_data.get("error"))

    # Cache result for 30 minutes
    cache.set(cache_key, health_data, ttl=1800)

    # Send notifications if requested
    if request.notify_owners:
        background_tasks.add_task(notify_repository_owners, request.repo_full_name, health_data)

    return health_data


@router.post("/ping/bulk")
async def ping_repositories_bulk(
    request: BulkPingRequest,
    background_tasks: BackgroundTasks
):
    """
    Ping multiple repositories matching a pattern

    Example:
    ```json
    {
        "repo_pattern": "-app",
        "max_repos": 50,
        "check_type": "health",
        "notify_owners": false
    }
    ```
    """
    headers = await get_github_headers()

    try:
        # Get all repositories
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.get(
                f"https://api.github.com/orgs/{settings.GITHUB_ORG}/repos",
                headers=headers,
                params={"per_page": 100, "sort": "updated"}
            )

            if response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail="Failed to fetch repositories")

            all_repos = response.json()

            # Filter repositories by pattern
            filtered_repos = [
                repo for repo in all_repos
                if request.repo_pattern in repo["name"]
            ][:request.max_repos]

            # Ping each repository
            results = []
            for repo in filtered_repos:
                health_data = await check_repository_health(repo["full_name"])
                results.append(health_data)

                # Send notifications if requested
                if request.notify_owners and health_data.get("health_score", 100) < 70:
                    background_tasks.add_task(notify_repository_owners, repo["full_name"], health_data)

            # Sort by health score (worst first)
            results.sort(key=lambda x: x.get("health_score", 100))

            return {
                "success": True,
                "total_checked": len(results),
                "pattern": request.repo_pattern,
                "results": results,
                "summary": {
                    "healthy": len([r for r in results if r.get("status") == "healthy"]),
                    "stale": len([r for r in results if r.get("status") == "stale"]),
                    "inactive": len([r for r in results if r.get("status") == "inactive"]),
                    "errors": len([r for r in results if r.get("status") == "error"]),
                    "avg_health_score": sum(r.get("health_score", 0) for r in results) / len(results) if results else 0
                }
            }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/health/summary")
async def get_repository_health_summary():
    """
    Get overall health summary for all Sephora-US-MarTechData repositories
    """
    headers = await get_github_headers()

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.get(
                f"https://api.github.com/orgs/{settings.GITHUB_ORG}/repos",
                headers=headers,
                params={"per_page": 100, "sort": "updated"}
            )

            if response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail="Failed to fetch repositories")

            all_repos = response.json()

            # Quick health check (without detailed analysis)
            from datetime import timezone
            now = datetime.now(timezone.utc)

            healthy_count = 0
            stale_count = 0
            inactive_count = 0

            for repo in all_repos:
                if repo.get("archived"):
                    continue

                updated_at = datetime.fromisoformat(repo["updated_at"].replace("Z", "+00:00"))
                days_since_update = (now - updated_at).days

                if days_since_update < 30:
                    healthy_count += 1
                elif days_since_update < 90:
                    stale_count += 1
                else:
                    inactive_count += 1

            return {
                "success": True,
                "org": settings.GITHUB_ORG,
                "total_repos": len(all_repos),
                "summary": {
                    "healthy": healthy_count,
                    "stale": stale_count,
                    "inactive": inactive_count,
                    "archived": len([r for r in all_repos if r.get("archived")])
                },
                "recommendations": [
                    f"Review {inactive_count} inactive repositories for archival",
                    f"Update {stale_count} stale repositories or mark as unmaintained"
                ] if inactive_count > 0 or stale_count > 0 else ["All repositories are healthy!"]
            }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ping/history/{repo_full_name}")
async def get_ping_history(repo_full_name: str):
    """
    Get historical ping data for a repository (if stored)
    """
    # TODO: Implement historical tracking in database
    return {
        "success": True,
        "repo": repo_full_name,
        "message": "Historical tracking not yet implemented",
        "history": []
    }
