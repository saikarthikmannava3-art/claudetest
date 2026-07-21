"""
README Scanner & Confluence Sync API Routes
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List
import os

from app.services.readme_scanner import ReadmeScanner
from app.core.security import get_current_user
from app.models.user import User

router = APIRouter()


class ReadmeScanRequest(BaseModel):
    org: str
    repo: str
    branch: str = "main"


class ConfluenceSyncRequest(BaseModel):
    org: str
    repo: str
    branch: str = "main"
    space_key: str
    page_title: Optional[str] = None
    parent_page_id: Optional[str] = None


class BulkSyncRequest(BaseModel):
    repos: List[dict]  # [{org, repo, branch, space_key, page_title}]
    space_key: str


@router.post("/scan")
async def scan_readme(
    request: ReadmeScanRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Scan README file from GitHub repository
    """
    try:
        github_token = os.getenv("GITHUB_TOKEN")
        if not github_token:
            raise HTTPException(status_code=500, detail="GitHub token not configured")

        scanner = ReadmeScanner(
            github_token=github_token,
            confluence_url=os.getenv("CONFLUENCE_URL", "https://confluence.sephora.com/wiki"),
            confluence_token=os.getenv("CONFLUENCE_TOKEN", ""),
            confluence_email=os.getenv("CONFLUENCE_EMAIL", "")
        )

        readme_data = await scanner.fetch_readme(
            org=request.org,
            repo=request.repo,
            branch=request.branch
        )

        if not readme_data:
            raise HTTPException(
                status_code=404,
                detail=f"README not found in {request.org}/{request.repo} on branch {request.branch}"
            )

        return {
            "success": True,
            "repo": f"{request.org}/{request.repo}",
            "branch": request.branch,
            "readme": {
                "path": readme_data["path"],
                "url": readme_data["url"],
                "preview": readme_data["content"][:500] + "..." if len(readme_data["content"]) > 500 else readme_data["content"],
                "size": len(readme_data["content"])
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/sync")
async def sync_to_confluence(
    request: ConfluenceSyncRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Sync README from GitHub to Confluence page
    """
    try:
        github_token = os.getenv("GITHUB_TOKEN")
        confluence_url = os.getenv("CONFLUENCE_URL", "https://confluence.sephora.com/wiki")
        confluence_token = os.getenv("CONFLUENCE_TOKEN")
        confluence_email = os.getenv("CONFLUENCE_EMAIL")

        if not github_token:
            raise HTTPException(status_code=500, detail="GitHub token not configured")

        if not confluence_token or not confluence_email:
            raise HTTPException(
                status_code=503,
                detail="Confluence not configured. Please set CONFLUENCE_TOKEN and CONFLUENCE_EMAIL in .env"
            )

        scanner = ReadmeScanner(
            github_token=github_token,
            confluence_url=confluence_url,
            confluence_token=confluence_token,
            confluence_email=confluence_email
        )

        result = await scanner.sync_readme_to_confluence(
            org=request.org,
            repo=request.repo,
            branch=request.branch,
            space_key=request.space_key,
            page_title=request.page_title,
            parent_page_id=request.parent_page_id
        )

        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Sync failed"))

        return {
            "success": True,
            "action": result["action"],
            "repo": f"{request.org}/{request.repo}",
            "branch": request.branch,
            "confluence_url": result["url"],
            "page_id": result["page_id"]
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/bulk-sync")
async def bulk_sync_to_confluence(
    request: BulkSyncRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Sync multiple READMEs to Confluence in bulk
    """
    try:
        github_token = os.getenv("GITHUB_TOKEN")
        confluence_url = os.getenv("CONFLUENCE_URL", "https://confluence.sephora.com/wiki")
        confluence_token = os.getenv("CONFLUENCE_TOKEN")
        confluence_email = os.getenv("CONFLUENCE_EMAIL")

        if not github_token or not confluence_token or not confluence_email:
            raise HTTPException(status_code=500, detail="GitHub or Confluence not configured")

        scanner = ReadmeScanner(
            github_token=github_token,
            confluence_url=confluence_url,
            confluence_token=confluence_token,
            confluence_email=confluence_email
        )

        results = []
        for repo_config in request.repos:
            try:
                result = await scanner.sync_readme_to_confluence(
                    org=repo_config.get("org"),
                    repo=repo_config.get("repo"),
                    branch=repo_config.get("branch", "main"),
                    space_key=request.space_key,
                    page_title=repo_config.get("page_title"),
                    parent_page_id=repo_config.get("parent_page_id")
                )

                results.append({
                    "repo": f"{repo_config['org']}/{repo_config['repo']}",
                    "success": result.get("success"),
                    "action": result.get("action"),
                    "url": result.get("url"),
                    "error": result.get("error")
                })
            except Exception as e:
                results.append({
                    "repo": f"{repo_config['org']}/{repo_config['repo']}",
                    "success": False,
                    "error": str(e)
                })

        success_count = sum(1 for r in results if r["success"])
        failed_count = len(results) - success_count

        return {
            "success": True,
            "total": len(results),
            "succeeded": success_count,
            "failed": failed_count,
            "results": results
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/config/status")
async def get_config_status():
    """Check if README sync is properly configured"""
    github_token = os.getenv("GITHUB_TOKEN")
    confluence_token = os.getenv("CONFLUENCE_TOKEN")
    confluence_email = os.getenv("CONFLUENCE_EMAIL")

    return {
        "github_configured": bool(github_token),
        "confluence_configured": bool(confluence_token and confluence_email),
        "confluence_url": os.getenv("CONFLUENCE_URL", "https://confluence.sephora.com/wiki")
    }
