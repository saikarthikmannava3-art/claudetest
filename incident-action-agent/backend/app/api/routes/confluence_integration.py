"""
Confluence Integration API
Handles Confluence page sync, search, and creation
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import httpx
import base64
from datetime import datetime
import os
from dotenv import load_dotenv
import logging

# Load environment variables
load_dotenv('.env.confluence')

router = APIRouter()
logger = logging.getLogger(__name__)

# Configuration
CONFLUENCE_BASE_URL = os.getenv('CONFLUENCE_BASE_URL', 'https://sephora.atlassian.net/wiki')
CONFLUENCE_EMAIL = os.getenv('CONFLUENCE_EMAIL', '')
CONFLUENCE_API_TOKEN = os.getenv('CONFLUENCE_API_TOKEN', '')


# ==================== Models ====================

class ConfluenceTestRequest(BaseModel):
    """Test connection request"""
    baseUrl: str
    email: EmailStr
    apiToken: str


class ConfluenceConfig(BaseModel):
    """Confluence configuration"""
    baseUrl: str
    email: EmailStr
    apiToken: str
    spaces: List[str] = []


class ConfluencePage(BaseModel):
    """Confluence page"""
    id: str
    title: str
    type: str  # page, blogpost
    spaceKey: str
    spaceName: str
    url: str
    lastModified: datetime
    lastModifiedBy: str
    excerpt: Optional[str] = None


class ConfluenceSpace(BaseModel):
    """Confluence space"""
    key: str
    name: str
    type: str  # global, personal
    url: str


class CreatePageRequest(BaseModel):
    """Create Confluence page request"""
    spaceKey: str
    title: str
    content: str
    parentPageId: Optional[str] = None


# ==================== Helper Functions ====================

def create_confluence_headers(email: str, api_token: str) -> dict:
    """
    Create authentication headers for Confluence API
    """
    auth_string = f"{email}:{api_token}"
    auth_bytes = auth_string.encode('ascii')
    auth_base64 = base64.b64encode(auth_bytes).decode('ascii')

    return {
        "Authorization": f"Basic {auth_base64}",
        "Content-Type": "application/json",
        "Accept": "application/json"
    }


async def fetch_user_info(base_url: str, headers: dict) -> dict:
    """Fetch current user info from Confluence"""
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            f"{base_url}/rest/api/user/current",
            headers=headers
        )

        if response.status_code == 200:
            return response.json()
        else:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to fetch user info: {response.text}"
            )


async def fetch_spaces(base_url: str, headers: dict) -> List[ConfluenceSpace]:
    """Fetch all accessible Confluence spaces"""
    spaces = []

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            f"{base_url}/rest/api/space",
            headers=headers,
            params={"limit": 100}
        )

        if response.status_code == 200:
            data = response.json()
            for space in data.get('results', []):
                spaces.append(ConfluenceSpace(
                    key=space['key'],
                    name=space['name'],
                    type=space['type'],
                    url=f"{base_url}/spaces/{space['key']}"
                ))
            return spaces
        else:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to fetch spaces: {response.text}"
            )


async def search_pages(base_url: str, headers: dict, query: str, space_keys: List[str] = None) -> List[ConfluencePage]:
    """Search Confluence pages"""
    pages = []

    # Build CQL query
    cql_parts = []
    if query:
        cql_parts.append(f'text ~ "{query}"')
    if space_keys:
        space_filter = ' OR '.join([f'space = {key}' for key in space_keys])
        cql_parts.append(f'({space_filter})')

    cql = ' AND '.join(cql_parts) if cql_parts else 'type = page'

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            f"{base_url}/rest/api/content/search",
            headers=headers,
            params={
                "cql": cql,
                "limit": 20,
                "expand": "space,history,version,body.view"
            }
        )

        if response.status_code == 200:
            data = response.json()
            for page in data.get('results', []):
                pages.append(ConfluencePage(
                    id=page['id'],
                    title=page['title'],
                    type=page['type'],
                    spaceKey=page['space']['key'],
                    spaceName=page['space']['name'],
                    url=f"{base_url}{page['_links']['webui']}",
                    lastModified=datetime.fromisoformat(page['history']['lastUpdated']['when'].replace('Z', '+00:00')),
                    lastModifiedBy=page['history']['lastUpdated']['by']['displayName'],
                    excerpt=page.get('body', {}).get('view', {}).get('value', '')[:200] if 'body' in page else None
                ))
            return pages
        else:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to search pages: {response.text}"
            )


async def create_page(base_url: str, headers: dict, page_request: CreatePageRequest) -> dict:
    """Create a new Confluence page"""

    # Build page data
    page_data = {
        "type": "page",
        "title": page_request.title,
        "space": {"key": page_request.spaceKey},
        "body": {
            "storage": {
                "value": page_request.content,
                "representation": "storage"
            }
        }
    }

    if page_request.parentPageId:
        page_data["ancestors"] = [{"id": page_request.parentPageId}]

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            f"{base_url}/rest/api/content",
            headers=headers,
            json=page_data
        )

        if response.status_code in [200, 201]:
            return response.json()
        else:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to create page: {response.text}"
            )


# ==================== API Routes ====================

@router.post("/test")
async def test_connection(request: ConfluenceTestRequest):
    """
    Test Confluence API connection
    """
    try:
        headers = create_confluence_headers(request.email, request.apiToken)

        # Test connection by fetching user info
        user_info = await fetch_user_info(request.baseUrl, headers)

        # Fetch accessible spaces
        spaces = await fetch_spaces(request.baseUrl, headers)

        return {
            "success": True,
            "message": "Successfully connected to Confluence!",
            "user": {
                "displayName": user_info.get('displayName'),
                "email": user_info.get('email'),
                "username": user_info.get('username')
            },
            "spaceCount": len(spaces),
            "spaces": [{"key": s.key, "name": s.name} for s in spaces[:10]]  # First 10 spaces
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Confluence test error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/spaces")
async def get_spaces(
    base_url: str = Query(..., description="Confluence base URL"),
    email: str = Query(..., description="User email"),
    api_token: str = Query(..., description="Confluence API token")
):
    """
    Get all accessible Confluence spaces
    """
    try:
        headers = create_confluence_headers(email, api_token)
        spaces = await fetch_spaces(base_url, headers)

        return {
            "success": True,
            "count": len(spaces),
            "spaces": [space.dict() for space in spaces]
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Spaces fetch error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search")
async def search_confluence(
    base_url: str = Query(..., description="Confluence base URL"),
    email: str = Query(..., description="User email"),
    api_token: str = Query(..., description="Confluence API token"),
    query: str = Query("", description="Search query"),
    spaces: str = Query("", description="Comma-separated space keys")
):
    """
    Search Confluence pages
    """
    try:
        headers = create_confluence_headers(email, api_token)

        space_keys = [s.strip() for s in spaces.split(',') if s.strip()] if spaces else None
        pages = await search_pages(base_url, headers, query, space_keys)

        return {
            "success": True,
            "count": len(pages),
            "pages": [page.dict() for page in pages]
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Search error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/page")
async def create_confluence_page(
    page_request: CreatePageRequest,
    base_url: str = Query(..., description="Confluence base URL"),
    email: str = Query(..., description="User email"),
    api_token: str = Query(..., description="Confluence API token")
):
    """
    Create a new Confluence page
    """
    try:
        headers = create_confluence_headers(email, api_token)
        result = await create_page(base_url, headers, page_request)

        return {
            "success": True,
            "message": "Page created successfully",
            "page": {
                "id": result['id'],
                "title": result['title'],
                "url": f"{base_url}{result['_links']['webui']}"
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Page creation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/recent")
async def get_recent_pages(
    base_url: str = Query(..., description="Confluence base URL"),
    email: str = Query(..., description="User email"),
    api_token: str = Query(..., description="Confluence API token"),
    limit: int = Query(10, description="Number of pages to fetch", ge=1, le=50)
):
    """
    Get recently updated pages
    """
    try:
        headers = create_confluence_headers(email, api_token)

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                f"{base_url}/rest/api/content",
                headers=headers,
                params={
                    "limit": limit,
                    "orderby": "history.lastUpdated desc",
                    "expand": "space,history,version"
                }
            )

            if response.status_code == 200:
                data = response.json()
                pages = []

                for page in data.get('results', []):
                    pages.append({
                        "id": page['id'],
                        "title": page['title'],
                        "spaceKey": page['space']['key'],
                        "spaceName": page['space']['name'],
                        "url": f"{base_url}{page['_links']['webui']}",
                        "lastModified": page['history']['lastUpdated']['when'],
                        "lastModifiedBy": page['history']['lastUpdated']['by']['displayName']
                    })

                return {
                    "success": True,
                    "count": len(pages),
                    "pages": pages
                }
            else:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to fetch recent pages: {response.text}"
                )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Recent pages error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


class ReadmeSyncRequest(BaseModel):
    """Sync README to Confluence"""
    repo: str
    branch: str
    readme_content: str
    branch_type: str
    generated_at: str


@router.post("/sync-readme")
async def sync_readme(
    request: ReadmeSyncRequest,
    base_url: str = Query(CONFLUENCE_BASE_URL, description="Confluence base URL"),
    email: str = Query(CONFLUENCE_EMAIL, description="User email"),
    api_token: str = Query(CONFLUENCE_API_TOKEN, description="Confluence API token")
):
    """Sync README content to Confluence"""
    try:
        if not email or not api_token:
            raise HTTPException(status_code=400, detail="Confluence credentials not configured")

        headers = create_confluence_headers(email, api_token)

        # Find or create page
        page_title = f"{request.repo} Documentation"
        if request.branch_type == 'feature':
            page_title = f"{request.repo} - {request.branch}"

        async with httpx.AsyncClient(timeout=30.0) as client:
            # Search for existing page
            search_response = await client.get(
                f"{base_url}/rest/api/content",
                headers=headers,
                params={
                    "title": page_title,
                    "spaceKey": "DOCS",
                    "expand": "version"
                }
            )

            # Prepare content with metadata
            metadata_html = f"""
<ac:structured-macro ac:name="info">
  <ac:rich-text-body>
    <p><strong>Documentation Source</strong></p>
    <ul>
      <li>Repository: <code>{request.repo}</code></li>
      <li>Branch: <code>{request.branch}</code> ({request.branch_type})</li>
      <li>Last Synced: {datetime.now().strftime('%Y-%m-%d %H:%M:%S UTC')}</li>
      <li>Generated: {request.generated_at}</li>
    </ul>
  </ac:rich-text-body>
</ac:structured-macro>
            """

            # Convert markdown to HTML (basic)
            content_html = request.readme_content.replace('\n', '<br/>').replace('**', '<strong>').replace('**', '</strong>')
            full_content = f"{metadata_html}<p>{content_html}</p>"

            if search_response.status_code == 200 and search_response.json().get('results'):
                # Update existing page
                page = search_response.json()['results'][0]

                update_response = await client.put(
                    f"{base_url}/rest/api/content/{page['id']}",
                    headers=headers,
                    json={
                        "id": page['id'],
                        "type": "page",
                        "title": page_title,
                        "space": {"key": "DOCS"},
                        "version": {"number": page['version']['number'] + 1},
                        "body": {"storage": {"value": full_content, "representation": "storage"}}
                    }
                )

                if update_response.status_code == 200:
                    return {
                        "success": True,
                        "message": "README synced successfully",
                        "page_id": page['id'],
                        "page_url": f"{base_url}{page['_links']['webui']}",
                        "synced_at": datetime.now().isoformat()
                    }
            else:
                # Create new page
                create_response = await client.post(
                    f"{base_url}/rest/api/content",
                    headers=headers,
                    json={
                        "type": "page",
                        "title": page_title,
                        "space": {"key": "DOCS"},
                        "body": {"storage": {"value": full_content, "representation": "storage"}}
                    }
                )

                if create_response.status_code in [200, 201]:
                    page = create_response.json()
                    return {
                        "success": True,
                        "message": "README synced successfully",
                        "page_id": page['id'],
                        "page_url": f"{base_url}{page['_links']['webui']}",
                        "synced_at": datetime.now().isoformat()
                    }

        raise HTTPException(status_code=500, detail="Failed to sync README")

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"README sync error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
