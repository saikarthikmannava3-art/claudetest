"""
Jira Integration API Routes
Configured for Sephora on-premise Jira Data Center (Bearer token / PAT auth, REST API v2)
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict
import httpx
import os
import asyncio

router = APIRouter()


async def jira_request(client: httpx.AsyncClient, method: str, url: str, **kwargs) -> httpx.Response:
    """Make a Jira request with retry on 429 rate limit."""
    for attempt in range(3):
        if method == "get":
            response = await client.get(url, **kwargs)
        elif method == "post":
            response = await client.post(url, **kwargs)
        else:
            response = await client.request(method, url, **kwargs)

        if response.status_code == 429:
            wait = int(response.headers.get("Retry-After", 5))
            await asyncio.sleep(wait)
            continue
        return response
    return response

# --- Auth helpers ---

def get_jira_env():
    """Load Jira connection details from environment variables."""
    return {
        "base_url": os.getenv("JIRA_SERVER", "https://jira.sephora.com"),
        "token": os.getenv("JIRA_API_TOKEN", ""),
        "email": os.getenv("JIRA_EMAIL", ""),
        "project": os.getenv("JIRA_PROJECT", "PDE"),
    }

def create_jira_headers(token: str) -> dict:
    """Create Bearer token headers for Sephora on-premise Jira (PAT auth)."""
    return {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }

# --- Request / Response models ---

class JiraTestRequest(BaseModel):
    baseUrl: str = "https://jira.sephora.com"
    token: str
    # Keep email optional for display purposes
    email: Optional[str] = None

class JiraConfigRequest(BaseModel):
    baseUrl: str = "https://jira.sephora.com"
    token: str
    email: Optional[str] = None
    projects: List[str] = ["PDE"]
    customFields: Optional[Dict[str, str]] = {}
    teamMapping: Optional[Dict[str, str]] = {}
    webhooksEnabled: bool = False
    autoAssignEnabled: bool = False

class JiraCreateIssueRequest(BaseModel):
    project_key: str = "PDE"
    summary: str
    description: str = ""
    issue_type: str = "Task"  # Task, Story, Bug, Sub-task
    priority: Optional[str] = None
    parent_key: Optional[str] = None  # for Sub-task
    assignee: Optional[str] = None
    labels: Optional[List[str]] = []

class JiraCommentRequest(BaseModel):
    issue_key: str
    body: str

class JiraTransitionRequest(BaseModel):
    issue_key: str
    transition_id: str

# --- Endpoints ---

@router.post("/test")
async def test_jira_connection(request: JiraTestRequest):
    """Test connection to Sephora on-premise Jira using Bearer PAT."""
    try:
        headers = create_jira_headers(request.token)

        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            # Use API v2 for on-premise Jira Data Center
            response = await client.get(
                f"{request.baseUrl}/rest/api/2/myself",
                headers=headers,
            )

            if response.status_code == 200:
                user_data = response.json()

                # Fetch projects
                projects_response = await client.get(
                    f"{request.baseUrl}/rest/api/2/project",
                    headers=headers,
                )

                project_count = 0
                if projects_response.status_code == 200:
                    project_count = len(projects_response.json())

                return {
                    "success": True,
                    "user": {
                        "displayName": user_data.get("displayName"),
                        "emailAddress": user_data.get("emailAddress"),
                        "name": user_data.get("name"),
                    },
                    "projectCount": project_count,
                    "message": "Connection successful!",
                }
            elif response.status_code == 401:
                raise HTTPException(status_code=401, detail="Invalid or expired Personal Access Token")
            elif response.status_code == 403:
                raise HTTPException(status_code=403, detail="Insufficient permissions for this PAT")
            else:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Jira API error: {response.text}",
                )

    except httpx.TimeoutException:
        raise HTTPException(status_code=408, detail="Connection timeout. Please check the Jira URL.")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/configure")
async def configure_jira(request: JiraConfigRequest):
    """Save Jira configuration after validating credentials."""
    try:
        headers = create_jira_headers(request.token)

        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.get(
                f"{request.baseUrl}/rest/api/2/myself",
                headers=headers,
            )

            if response.status_code != 200:
                raise HTTPException(status_code=400, detail="Invalid Personal Access Token")

        config_data = {
            "baseUrl": request.baseUrl,
            "email": request.email,
            "token": request.token,
            "projects": request.projects,
            "customFields": request.customFields,
            "teamMapping": request.teamMapping,
            "webhooksEnabled": request.webhooksEnabled,
            "autoAssignEnabled": request.autoAssignEnabled,
        }

        # TODO: Save to database
        # await db.jira_config.create(config_data)

        return {
            "success": True,
            "message": "Configuration saved successfully",
            "config": {
                "baseUrl": request.baseUrl,
                "email": request.email,
                "projectCount": len(request.projects),
                "webhooksEnabled": request.webhooksEnabled,
                "autoAssignEnabled": request.autoAssignEnabled,
            },
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/projects")
async def get_jira_projects():
    """Fetch all Jira projects the PAT has access to."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured. Set JIRA_API_TOKEN env var.")

    headers = create_jira_headers(env["token"])

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.get(
                f"{env['base_url']}/rest/api/2/project",
                headers=headers,
            )

            if response.status_code == 200:
                projects = response.json()
                return {
                    "success": True,
                    "projects": [
                        {
                            "key": p.get("key"),
                            "name": p.get("name"),
                            "projectTypeKey": p.get("projectTypeKey"),
                        }
                        for p in projects
                    ],
                }
            else:
                raise HTTPException(status_code=response.status_code, detail="Failed to fetch projects")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/sprints")
async def get_jira_sprints(board_id: int = 1590, state: str = "active,future"):
    """Fetch sprints for a board (default: Marvels board 1590)."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured")

    headers = create_jira_headers(env["token"])

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.get(
                f"{env['base_url']}/rest/agile/1.0/board/{board_id}/sprint",
                headers=headers,
                params={"state": state, "maxResults": 20},
            )

            if response.status_code == 200:
                data = response.json()
                sprints = [
                    {
                        "id": s.get("id"),
                        "name": s.get("name"),
                        "state": s.get("state"),
                        "startDate": s.get("startDate"),
                        "endDate": s.get("endDate"),
                    }
                    for s in data.get("values", [])
                ]
                return {"success": True, "sprints": sprints}
            else:
                raise HTTPException(status_code=response.status_code, detail=f"Failed to fetch sprints: {response.text}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/fix-versions")
async def get_fix_versions():
    """Fetch fix versions for the project."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured")

    headers = create_jira_headers(env["token"])

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.get(
                f"{env['base_url']}/rest/api/2/project/{env['project']}/versions",
                headers=headers,
            )

            if response.status_code == 200:
                versions = response.json()
                # Return recent versions (last 10 unreleased + last 5 released)
                unreleased = [v for v in versions if not v.get("released", False)]
                released = [v for v in versions if v.get("released", False)]
                recent = unreleased[-10:] + released[-5:]
                return {
                    "success": True,
                    "versions": [
                        {
                            "id": v.get("id"),
                            "name": v.get("name"),
                            "released": v.get("released", False),
                            "releaseDate": v.get("releaseDate"),
                        }
                        for v in recent
                    ],
                }
            else:
                raise HTTPException(status_code=response.status_code, detail="Failed to fetch versions")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/issues")
async def get_jira_issues(
    projects: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    assignee: Optional[str] = None,
    labels: Optional[str] = None,
    sprint: Optional[str] = None,
    fix_version: Optional[str] = None,
    issue_type: Optional[str] = None,
    created_after: Optional[str] = None,
    created_before: Optional[str] = None,
    updated_after: Optional[str] = None,
    jql: Optional[str] = None,
    limit: int = 50,
):
    """Fetch Jira issues with filters or raw JQL."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured")

    # Build JQL query
    if jql:
        final_jql = jql
    else:
        jql_parts = []

        if projects:
            project_list = projects.split(",")
            jql_parts.append(f"project IN ({','.join(project_list)})")
        else:
            # Default to configured project
            jql_parts.append(f"project = {env['project']}")

        if status:
            jql_parts.append(f'status = "{status}"')
        if priority:
            jql_parts.append(f'priority = "{priority}"')
        if assignee:
            if assignee == "currentUser()":
                jql_parts.append("assignee = currentUser()")
            else:
                jql_parts.append(f'assignee = "{assignee}"')
        if labels:
            label_list = labels.split(",")
            label_conditions = [f'labels = "{label.strip()}"' for label in label_list]
            jql_parts.append(f'({" OR ".join(label_conditions)})')
        if sprint:
            if sprint == "current":
                jql_parts.append("sprint in openSprints()")
            else:
                jql_parts.append(f'sprint = "{sprint}"')
        if fix_version:
            jql_parts.append(f'fixVersion = "{fix_version}"')
        if issue_type:
            jql_parts.append(f'issuetype = "{issue_type}"')
        if created_after:
            jql_parts.append(f'created >= "{created_after}"')
        if created_before:
            jql_parts.append(f'created <= "{created_before}"')
        if updated_after:
            jql_parts.append(f'updated >= "{updated_after}"')

        final_jql = " AND ".join(jql_parts) if jql_parts else f"project = {env['project']}"
        final_jql += " ORDER BY updated DESC"

    headers = create_jira_headers(env["token"])

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.get(
                f"{env['base_url']}/rest/api/2/search",
                headers=headers,
                params={
                    "jql": final_jql,
                    "maxResults": limit,
                    "fields": "summary,status,priority,assignee,reporter,created,updated,labels,description,project,issuetype,fixVersions,customfield_10410",
                },
            )

            if response.status_code == 200:
                data = response.json()
                issues = []

                for issue in data.get("issues", []):
                    fields = issue.get("fields", {})
                    fix_versions = fields.get("fixVersions", [])
                    sprint_field = fields.get("customfield_10410")
                    sprint_name = None
                    if sprint_field:
                        # Sprint field can be a string like "com.atlassian.greenhopper...name=Sprint Name,..."
                        if isinstance(sprint_field, str) and "name=" in sprint_field:
                            try:
                                sprint_name = sprint_field.split("name=")[1].split(",")[0]
                            except (IndexError, AttributeError):
                                sprint_name = None
                        elif isinstance(sprint_field, dict):
                            sprint_name = sprint_field.get("name")

                    issues.append({
                        "key": issue.get("key"),
                        "summary": fields.get("summary"),
                        "status": fields.get("status", {}).get("name"),
                        "priority": fields.get("priority", {}).get("name"),
                        "assignee": fields.get("assignee", {}).get("displayName") if fields.get("assignee") else None,
                        "reporter": fields.get("reporter", {}).get("displayName") if fields.get("reporter") else None,
                        "created": fields.get("created"),
                        "updated": fields.get("updated"),
                        "labels": fields.get("labels", []),
                        "description": fields.get("description"),
                        "project": fields.get("project", {}).get("key"),
                        "issueType": fields.get("issuetype", {}).get("name"),
                        "fixVersions": [v.get("name") for v in fix_versions] if fix_versions else [],
                        "sprint": sprint_name,
                        "url": f"{env['base_url']}/browse/{issue.get('key')}",
                    })

                return {
                    "success": True,
                    "total": data.get("total"),
                    "issues": issues,
                }
            else:
                raise HTTPException(status_code=response.status_code, detail=f"JQL search failed: {response.text}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/issue/{issue_key}")
async def get_jira_issue(issue_key: str):
    """Fetch a single Jira issue by key (e.g. PDE-1317)."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured")

    headers = create_jira_headers(env["token"])

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.get(
                f"{env['base_url']}/rest/api/2/issue/{issue_key}",
                headers=headers,
            )

            if response.status_code == 200:
                issue = response.json()
                fields = issue.get("fields", {})
                return {
                    "success": True,
                    "issue": {
                        "key": issue.get("key"),
                        "summary": fields.get("summary"),
                        "description": fields.get("description"),
                        "status": fields.get("status", {}).get("name"),
                        "priority": fields.get("priority", {}).get("name"),
                        "assignee": fields.get("assignee", {}).get("displayName") if fields.get("assignee") else None,
                        "reporter": fields.get("reporter", {}).get("displayName") if fields.get("reporter") else None,
                        "created": fields.get("created"),
                        "updated": fields.get("updated"),
                        "labels": fields.get("labels", []),
                        "project": fields.get("project", {}).get("key"),
                        "issueType": fields.get("issuetype", {}).get("name"),
                        "url": f"{env['base_url']}/browse/{issue.get('key')}",
                    },
                }
            elif response.status_code == 404:
                raise HTTPException(status_code=404, detail=f"Issue {issue_key} not found")
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/issue")
async def create_jira_issue(request: JiraCreateIssueRequest):
    """Create a new Jira issue (Task, Story, Bug, or Sub-task)."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured")

    headers = create_jira_headers(env["token"])

    payload: dict = {
        "fields": {
            "project": {"key": request.project_key},
            "summary": request.summary,
            "description": request.description,
            "issuetype": {"name": request.issue_type},
        }
    }

    if request.priority:
        payload["fields"]["priority"] = {"name": request.priority}
    if request.parent_key:
        payload["fields"]["parent"] = {"key": request.parent_key}
    if request.labels:
        payload["fields"]["labels"] = request.labels

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.post(
                f"{env['base_url']}/rest/api/2/issue",
                headers=headers,
                json=payload,
            )

            if response.status_code in (200, 201):
                data = response.json()
                issue_key = data.get("key")
                return {
                    "success": True,
                    "key": issue_key,
                    "url": f"{env['base_url']}/browse/{issue_key}",
                    "message": f"Created {request.issue_type} {issue_key}",
                }
            else:
                raise HTTPException(status_code=response.status_code, detail=f"Failed to create issue: {response.text}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/issue/{issue_key}/comment")
async def add_jira_comment(issue_key: str, request: JiraCommentRequest):
    """Add a comment to a Jira issue."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured")

    headers = create_jira_headers(env["token"])

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.post(
                f"{env['base_url']}/rest/api/2/issue/{issue_key}/comment",
                headers=headers,
                json={"body": request.body},
            )

            if response.status_code in (200, 201):
                return {"success": True, "message": f"Comment added to {issue_key}"}
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/issue/{issue_key}/transitions")
async def get_jira_transitions(issue_key: str):
    """Get available transitions for a Jira issue."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured")

    headers = create_jira_headers(env["token"])

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.get(
                f"{env['base_url']}/rest/api/2/issue/{issue_key}/transitions",
                headers=headers,
            )

            if response.status_code == 200:
                data = response.json()
                return {
                    "success": True,
                    "transitions": [
                        {"id": t.get("id"), "name": t.get("name")}
                        for t in data.get("transitions", [])
                    ],
                }
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/issue/{issue_key}/transition")
async def transition_jira_issue(issue_key: str, request: JiraTransitionRequest):
    """Transition a Jira issue to a new status."""
    env = get_jira_env()
    if not env["token"]:
        raise HTTPException(status_code=400, detail="Jira not configured")

    headers = create_jira_headers(env["token"])

    try:
        async with httpx.AsyncClient(timeout=30.0, verify=False) as client:
            response = await client.post(
                f"{env['base_url']}/rest/api/2/issue/{issue_key}/transitions",
                headers=headers,
                json={"transition": {"id": request.transition_id}},
            )

            if response.status_code in (200, 204):
                return {"success": True, "message": f"Transitioned {issue_key}"}
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/webhook")
async def jira_webhook(payload: dict):
    """Handle Jira webhook events."""
    try:
        event_type = payload.get("webhookEvent")
        issue_key = payload.get("issue", {}).get("key")

        if event_type == "jira:issue_created":
            pass
        elif event_type == "jira:issue_updated":
            pass
        elif event_type == "jira:issue_deleted":
            pass

        return {
            "success": True,
            "message": f"Webhook processed: {event_type} for {issue_key}",
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
