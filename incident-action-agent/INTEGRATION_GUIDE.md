# 🔗 Integration Guide
## Connecting SPA with Sephora Systems & Jira

---

## 📋 Overview

This guide provides step-by-step instructions for integrating SPA with:
1. **Jira** - Issue tracking and project management
2. **Confluence** - Documentation and knowledge base
3. **Microsoft Teams** - Chat and collaboration
4. **Outlook** - Calendar and email
5. **Sephora Internal Systems** - Custom integrations

---

## 🎯 Integration 1: Jira

### Prerequisites
- Jira Cloud or Jira Data Center access
- API token or OAuth credentials
- Admin permissions to create webhooks

### Step 1: Get Jira API Credentials

#### Option A: API Token (Simpler)
```bash
# 1. Go to: https://id.atlassian.com/manage-profile/security/api-tokens
# 2. Click "Create API token"
# 3. Name it "SPA Integration"
# 4. Copy the token (save it securely!)
```

#### Option B: OAuth 2.0 (Recommended for Production)
```bash
# 1. Go to: https://developer.atlassian.com/console/myapps/
# 2. Create new app
# 3. Enable Jira API
# 4. Configure OAuth 2.0 (3LO)
# 5. Set redirect URI: https://your-spa-domain.com/api/oauth/jira/callback
# 6. Copy Client ID and Client Secret
```

### Step 2: Configure Backend

Create Jira integration file:

```python
# backend/app/integrations/jira.py

from typing import List, Optional
import httpx
from pydantic import BaseModel
import base64
from fastapi import HTTPException

class JiraConfig(BaseModel):
    base_url: str  # e.g., "https://sephora.atlassian.net"
    email: str  # Your Jira email
    api_token: str  # Your API token
    # Or OAuth
    client_id: Optional[str] = None
    client_secret: Optional[str] = None
    access_token: Optional[str] = None

class JiraIssue(BaseModel):
    id: str
    key: str  # e.g., "SPA-123"
    summary: str
    description: Optional[str]
    status: str
    priority: str
    assignee: Optional[str]
    created: str
    updated: str
    url: str

class JiraClient:
    def __init__(self, config: JiraConfig):
        self.config = config
        self.base_url = config.base_url.rstrip('/')
        self.api_url = f"{self.base_url}/rest/api/3"

        # Setup authentication headers
        if config.api_token:
            # Basic auth with API token
            auth_str = f"{config.email}:{config.api_token}"
            auth_bytes = auth_str.encode('ascii')
            auth_b64 = base64.b64encode(auth_bytes).decode('ascii')
            self.headers = {
                "Authorization": f"Basic {auth_b64}",
                "Content-Type": "application/json"
            }
        elif config.access_token:
            # OAuth
            self.headers = {
                "Authorization": f"Bearer {config.access_token}",
                "Content-Type": "application/json"
            }
        else:
            raise ValueError("Must provide either api_token or access_token")

    async def get_issues(
        self,
        jql: str = "project = SPA ORDER BY created DESC",
        max_results: int = 50
    ) -> List[JiraIssue]:
        """Get issues using JQL query"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.api_url}/search",
                headers=self.headers,
                params={
                    "jql": jql,
                    "maxResults": max_results,
                    "fields": "summary,description,status,priority,assignee,created,updated"
                }
            )

            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Jira API error: {response.text}"
                )

            data = response.json()
            issues = []

            for issue in data.get("issues", []):
                fields = issue["fields"]
                issues.append(JiraIssue(
                    id=issue["id"],
                    key=issue["key"],
                    summary=fields["summary"],
                    description=fields.get("description"),
                    status=fields["status"]["name"],
                    priority=fields["priority"]["name"],
                    assignee=fields.get("assignee", {}).get("displayName"),
                    created=fields["created"],
                    updated=fields["updated"],
                    url=f"{self.base_url}/browse/{issue['key']}"
                ))

            return issues

    async def create_issue(
        self,
        project_key: str,
        summary: str,
        description: str,
        issue_type: str = "Task",
        priority: str = "Medium"
    ) -> JiraIssue:
        """Create a new Jira issue"""
        payload = {
            "fields": {
                "project": {"key": project_key},
                "summary": summary,
                "description": {
                    "type": "doc",
                    "version": 1,
                    "content": [
                        {
                            "type": "paragraph",
                            "content": [
                                {"type": "text", "text": description}
                            ]
                        }
                    ]
                },
                "issuetype": {"name": issue_type},
                "priority": {"name": priority}
            }
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.api_url}/issue",
                headers=self.headers,
                json=payload
            )

            if response.status_code not in [200, 201]:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to create issue: {response.text}"
                )

            data = response.json()
            issue_key = data["key"]

            # Fetch the created issue
            return await self.get_issue(issue_key)

    async def get_issue(self, issue_key: str) -> JiraIssue:
        """Get a single issue by key"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.api_url}/issue/{issue_key}",
                headers=self.headers
            )

            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Issue not found: {issue_key}"
                )

            issue = response.json()
            fields = issue["fields"]

            return JiraIssue(
                id=issue["id"],
                key=issue["key"],
                summary=fields["summary"],
                description=fields.get("description"),
                status=fields["status"]["name"],
                priority=fields["priority"]["name"],
                assignee=fields.get("assignee", {}).get("displayName"),
                created=fields["created"],
                updated=fields["updated"],
                url=f"{self.base_url}/browse/{issue['key']}"
            )

    async def update_issue(
        self,
        issue_key: str,
        summary: Optional[str] = None,
        description: Optional[str] = None,
        status: Optional[str] = None
    ) -> JiraIssue:
        """Update an existing issue"""
        fields = {}

        if summary:
            fields["summary"] = summary

        if description:
            fields["description"] = {
                "type": "doc",
                "version": 1,
                "content": [
                    {
                        "type": "paragraph",
                        "content": [{"type": "text", "text": description}]
                    }
                ]
            }

        async with httpx.AsyncClient() as client:
            # Update fields
            if fields:
                response = await client.put(
                    f"{self.api_url}/issue/{issue_key}",
                    headers=self.headers,
                    json={"fields": fields}
                )

                if response.status_code not in [200, 204]:
                    raise HTTPException(
                        status_code=response.status_code,
                        detail=f"Failed to update issue: {response.text}"
                    )

            # Update status (transition)
            if status:
                # Get available transitions
                trans_response = await client.get(
                    f"{self.api_url}/issue/{issue_key}/transitions",
                    headers=self.headers
                )
                transitions = trans_response.json()["transitions"]

                # Find matching transition
                transition_id = None
                for t in transitions:
                    if t["to"]["name"].lower() == status.lower():
                        transition_id = t["id"]
                        break

                if transition_id:
                    await client.post(
                        f"{self.api_url}/issue/{issue_key}/transitions",
                        headers=self.headers,
                        json={"transition": {"id": transition_id}}
                    )

            return await self.get_issue(issue_key)

    async def add_comment(self, issue_key: str, comment: str):
        """Add a comment to an issue"""
        payload = {
            "body": {
                "type": "doc",
                "version": 1,
                "content": [
                    {
                        "type": "paragraph",
                        "content": [{"type": "text", "text": comment}]
                    }
                ]
            }
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.api_url}/issue/{issue_key}/comment",
                headers=self.headers,
                json=payload
            )

            if response.status_code not in [200, 201]:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to add comment: {response.text}"
                )

# Initialize Jira client
jira_client = None

def get_jira_client() -> JiraClient:
    global jira_client
    if not jira_client:
        config = JiraConfig(
            base_url="https://sephora.atlassian.net",
            email="your-email@sephora.com",
            api_token="your-api-token"  # Store in environment variable!
        )
        jira_client = JiraClient(config)
    return jira_client
```

### Step 3: Create API Routes

```python
# backend/app/api/routes/jira.py

from fastapi import APIRouter, HTTPException
from typing import List
from app.integrations.jira import get_jira_client, JiraIssue
from pydantic import BaseModel

router = APIRouter()

class CreateIssueRequest(BaseModel):
    project_key: str
    summary: str
    description: str
    issue_type: str = "Task"
    priority: str = "Medium"

class UpdateIssueRequest(BaseModel):
    summary: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None

@router.get("/issues", response_model=List[JiraIssue])
async def get_issues(
    jql: str = "assignee = currentUser() ORDER BY created DESC",
    max_results: int = 50
):
    """Get Jira issues"""
    client = get_jira_client()
    return await client.get_issues(jql=jql, max_results=max_results)

@router.get("/issues/{issue_key}", response_model=JiraIssue)
async def get_issue(issue_key: str):
    """Get a single Jira issue"""
    client = get_jira_client()
    return await client.get_issue(issue_key)

@router.post("/issues", response_model=JiraIssue)
async def create_issue(request: CreateIssueRequest):
    """Create a new Jira issue"""
    client = get_jira_client()
    return await client.create_issue(
        project_key=request.project_key,
        summary=request.summary,
        description=request.description,
        issue_type=request.issue_type,
        priority=request.priority
    )

@router.put("/issues/{issue_key}", response_model=JiraIssue)
async def update_issue(issue_key: str, request: UpdateIssueRequest):
    """Update a Jira issue"""
    client = get_jira_client()
    return await client.update_issue(
        issue_key=issue_key,
        summary=request.summary,
        description=request.description,
        status=request.status
    )

@router.post("/issues/{issue_key}/comment")
async def add_comment(issue_key: str, comment: str):
    """Add a comment to an issue"""
    client = get_jira_client()
    await client.add_comment(issue_key, comment)
    return {"message": "Comment added successfully"}
```

### Step 4: Register Router

```python
# backend/app/main.py

from app.api.routes import jira

# Add to your existing routers
app.include_router(jira.router, prefix="/api/jira", tags=["Jira"])
```

### Step 5: Frontend Integration

```typescript
// frontend/src/api/jira.ts

import axios from 'axios';

const API_BASE = 'http://localhost:8000/api/jira';

export interface JiraIssue {
  id: string;
  key: string;
  summary: string;
  description?: string;
  status: string;
  priority: string;
  assignee?: string;
  created: string;
  updated: string;
  url: string;
}

export const jiraApi = {
  // Get issues
  async getIssues(jql?: string, maxResults = 50): Promise<JiraIssue[]> {
    const response = await axios.get(`${API_BASE}/issues`, {
      params: { jql, max_results: maxResults }
    });
    return response.data;
  },

  // Get single issue
  async getIssue(issueKey: string): Promise<JiraIssue> {
    const response = await axios.get(`${API_BASE}/issues/${issueKey}`);
    return response.data;
  },

  // Create issue
  async createIssue(data: {
    project_key: string;
    summary: string;
    description: string;
    issue_type?: string;
    priority?: string;
  }): Promise<JiraIssue> {
    const response = await axios.post(`${API_BASE}/issues`, data);
    return response.data;
  },

  // Update issue
  async updateIssue(
    issueKey: string,
    data: {
      summary?: string;
      description?: string;
      status?: string;
    }
  ): Promise<JiraIssue> {
    const response = await axios.put(`${API_BASE}/issues/${issueKey}`, data);
    return response.data;
  },

  // Add comment
  async addComment(issueKey: string, comment: string): Promise<void> {
    await axios.post(`${API_BASE}/issues/${issueKey}/comment`, { comment });
  }
};
```

### Step 6: Create Jira Widget Component

```typescript
// frontend/src/components/widgets/JiraWidget.tsx

import { useState, useEffect } from 'react';
import { jiraApi, JiraIssue } from '../../api/jira';
import { ExternalLink, Plus } from 'lucide-react';

export const JiraWidget = () => {
  const [issues, setIssues] = useState<JiraIssue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIssues();
  }, []);

  const loadIssues = async () => {
    try {
      const data = await jiraApi.getIssues(
        'assignee = currentUser() AND status != Done ORDER BY priority DESC'
      );
      setIssues(data);
    } catch (error) {
      console.error('Failed to load Jira issues:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-primary-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">My Jira Issues</h3>
        <button
          onClick={() => {/* Open create issue modal */}}
          className="p-2 hover:bg-primary-50 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : issues.length === 0 ? (
        <p className="text-primary-500 text-sm">No open issues assigned to you</p>
      ) : (
        <div className="space-y-3">
          {issues.map(issue => (
            <a
              key={issue.id}
              href={issue.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-primary-50 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-primary-500">{issue.key}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getPriorityColor(issue.priority)}`}>
                    {issue.priority}
                  </span>
                </div>
                <p className="text-sm font-medium text-sephora-black truncate">
                  {issue.summary}
                </p>
                <p className="text-xs text-primary-500 mt-1">{issue.status}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

function getPriorityColor(priority: string) {
  switch (priority.toLowerCase()) {
    case 'highest':
    case 'critical':
      return 'bg-red-100 text-red-700';
    case 'high':
      return 'bg-orange-100 text-orange-700';
    case 'medium':
      return 'bg-yellow-100 text-yellow-700';
    case 'low':
    case 'lowest':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}
```

### Step 7: Environment Variables

```bash
# .env file
JIRA_BASE_URL=https://sephora.atlassian.net
JIRA_EMAIL=your-email@sephora.com
JIRA_API_TOKEN=your-api-token-here
JIRA_PROJECT_KEY=SPA
```

```python
# backend/app/config.py
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    jira_base_url: str
    jira_email: str
    jira_api_token: str
    jira_project_key: str = "SPA"

    class Config:
        env_file = ".env"

settings = Settings()
```

---

## 🔗 Integration 2: Confluence

### Step 1: Similar Setup to Jira

Confluence uses the same authentication as Jira (same API token works).

```python
# backend/app/integrations/confluence.py

class ConfluenceClient:
    def __init__(self, config: JiraConfig):  # Same config as Jira
        self.base_url = config.base_url.replace('atlassian.net', 'atlassian.net/wiki')
        self.api_url = f"{self.base_url}/rest/api"

        # Same auth headers as Jira
        if config.api_token:
            auth_str = f"{config.email}:{config.api_token}"
            auth_bytes = auth_str.encode('ascii')
            auth_b64 = base64.b64encode(auth_bytes).decode('ascii')
            self.headers = {
                "Authorization": f"Basic {auth_b64}",
                "Content-Type": "application/json"
            }

    async def search_content(self, cql: str, limit: int = 25):
        """Search Confluence using CQL"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.api_url}/content/search",
                headers=self.headers,
                params={"cql": cql, "limit": limit}
            )
            return response.json()

    async def get_page(self, page_id: str):
        """Get a Confluence page"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.api_url}/content/{page_id}",
                headers=self.headers,
                params={"expand": "body.storage,version"}
            )
            return response.json()

    async def create_page(self, space_key: str, title: str, content: str):
        """Create a new page"""
        payload = {
            "type": "page",
            "title": title,
            "space": {"key": space_key},
            "body": {
                "storage": {
                    "value": content,
                    "representation": "storage"
                }
            }
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.api_url}/content",
                headers=self.headers,
                json=payload
            )
            return response.json()
```

---

## 📧 Integration 3: Microsoft Outlook

### Step 1: Register Azure AD App

1. Go to https://portal.azure.com
2. Navigate to "Azure Active Directory" → "App registrations"
3. Click "New registration"
4. Name: "SPA Integration"
5. Redirect URI: `https://your-domain.com/api/oauth/outlook/callback`
6. Click "Register"
7. Note the "Application (client) ID"
8. Go to "Certificates & secrets" → Create new client secret
9. Copy the secret value

### Step 2: Configure Permissions

In your app:
1. Go to "API permissions"
2. Add permissions:
   - Microsoft Graph → Delegated permissions
   - Calendars.ReadWrite
   - Mail.ReadWrite
   - User.Read
3. Grant admin consent

### Step 3: Backend Integration

```python
# backend/app/integrations/outlook.py

from msal import ConfidentialClientApplication
import httpx

class OutlookClient:
    def __init__(self, client_id: str, client_secret: str, tenant_id: str):
        self.client_id = client_id
        self.client_secret = client_secret
        self.tenant_id = tenant_id
        self.authority = f"https://login.microsoftonline.com/{tenant_id}"
        self.scope = ["https://graph.microsoft.com/.default"]

        self.app = ConfidentialClientApplication(
            client_id,
            authority=self.authority,
            client_credential=client_secret
        )

    async def get_access_token(self):
        result = self.app.acquire_token_silent(self.scope, account=None)
        if not result:
            result = self.app.acquire_token_for_client(scopes=self.scope)

        if "access_token" in result:
            return result["access_token"]
        else:
            raise Exception(f"Could not acquire token: {result.get('error_description')}")

    async def get_calendar_events(self, user_email: str, start_date: str, end_date: str):
        """Get calendar events"""
        token = await self.get_access_token()

        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://graph.microsoft.com/v1.0/users/{user_email}/calendar/events",
                headers={"Authorization": f"Bearer {token}"},
                params={
                    "startDateTime": start_date,
                    "endDateTime": end_date
                }
            )
            return response.json()

    async def create_event(self, user_email: str, event_data: dict):
        """Create a calendar event"""
        token = await self.get_access_token()

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"https://graph.microsoft.com/v1.0/users/{user_email}/calendar/events",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json"
                },
                json=event_data
            )
            return response.json()
```

---

## 🎯 Integration 4: Sephora Internal Systems

### For Internal Sephora APIs

You'll need to contact your IT/API team to get:

1. **API Documentation** - Endpoints, authentication
2. **API Keys/Credentials**
3. **Network Access** - VPN requirements, IP whitelisting
4. **Rate Limits** - Request throttling
5. **Support Contact** - Who to reach for issues

### General Pattern for Internal APIs

```python
# backend/app/integrations/sephora_api.py

class SephoraAPIClient:
    def __init__(self, api_key: str, base_url: str):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

    async def get_employee_info(self, employee_id: str):
        """Get employee information"""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/employees/{employee_id}",
                headers=self.headers
            )
            return response.json()

    # Add more methods as needed based on available APIs
```

---

## 📝 Next Steps

### 1. Obtain Credentials

**Jira/Confluence:**
- [ ] Create API token at https://id.atlassian.com/manage-profile/security/api-tokens
- [ ] Note your Jira URL (e.g., sephora.atlassian.net)
- [ ] Get your project key from Jira

**Outlook:**
- [ ] Contact IT to create Azure AD app registration
- [ ] Get client ID and secret
- [ ] Get tenant ID

**Sephora Systems:**
- [ ] Contact API team for documentation
- [ ] Request API keys
- [ ] Review authentication method
- [ ] Test connectivity

### 2. Set Environment Variables

```bash
# .env
JIRA_BASE_URL=https://sephora.atlassian.net
JIRA_EMAIL=your-email@sephora.com
JIRA_API_TOKEN=your-token

OUTLOOK_CLIENT_ID=your-client-id
OUTLOOK_CLIENT_SECRET=your-secret
OUTLOOK_TENANT_ID=your-tenant-id

SEPHORA_API_KEY=your-api-key
SEPHORA_API_URL=https://api.sephora.com
```

### 3. Test Integrations

```bash
# Test Jira
curl -H "Authorization: Basic $(echo -n 'email:token' | base64)" \
  https://sephora.atlassian.net/rest/api/3/myself

# Test Outlook (after getting token)
curl -H "Authorization: Bearer $TOKEN" \
  https://graph.microsoft.com/v1.0/me
```

### 4. Implement in UI

Add integration widgets to dashboard based on the examples provided.

---

## 🔒 Security Best Practices

1. **Never commit credentials** - Use environment variables
2. **Encrypt tokens** - Store encrypted in database
3. **Use OAuth** - Preferred over API tokens
4. **Implement rate limiting** - Protect your quotas
5. **Log API calls** - For debugging and audit
6. **Handle errors gracefully** - Don't expose internal errors
7. **Validate inputs** - Prevent injection attacks

---

## 📞 Support

For integration issues:

- **Jira:** Check https://developer.atlassian.com/cloud/jira/platform/rest/v3/
- **Confluence:** https://developer.atlassian.com/cloud/confluence/rest/v1/
- **Microsoft Graph:** https://docs.microsoft.com/en-us/graph/
- **Internal APIs:** Contact your IT/API team

---

**Integration complete! Your SPA now connects to Sephora's ecosystem.** 🚀
