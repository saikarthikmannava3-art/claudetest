from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime


class GitHubCredentials(BaseModel):
    """GitHub personal access token"""
    token: str = Field(..., description="GitHub Personal Access Token")


class JiraCredentials(BaseModel):
    """Jira API credentials"""
    email: str = Field(..., description="Jira account email")
    api_token: str = Field(..., description="Jira API token")
    server: str = Field(..., description="Jira server URL (e.g., https://jira.sephora.com)")


class ConfluenceCredentials(BaseModel):
    """Confluence API credentials"""
    email: str = Field(..., description="Confluence account email")
    api_token: str = Field(..., description="Confluence API token")
    server: str = Field(..., description="Confluence server URL (e.g., https://confluence.sephora.com)")


class TeamsCredentials(BaseModel):
    """Microsoft Teams credentials"""
    access_token: Optional[str] = Field(None, description="OAuth access token")
    refresh_token: Optional[str] = Field(None, description="OAuth refresh token")


class UserCredentialsCreate(BaseModel):
    """Create/update user credentials for an integration"""
    integration_type: str = Field(..., description="Integration type: github, jira, confluence, teams")
    credentials: Dict[str, Any] = Field(..., description="Credentials data (will be encrypted)")


class UserCredentialsResponse(BaseModel):
    """Response model for user credentials (without sensitive data)"""
    id: int
    user_id: int
    integration_type: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
    has_credentials: bool = Field(True, description="Indicates if credentials are configured")

    class Config:
        from_attributes = True


class UserIntegrationsStatus(BaseModel):
    """Overall status of user's integrations"""
    github: Optional[UserCredentialsResponse] = None
    jira: Optional[UserCredentialsResponse] = None
    confluence: Optional[UserCredentialsResponse] = None
    teams: Optional[UserCredentialsResponse] = None
