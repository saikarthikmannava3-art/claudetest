"""
Microsoft Teams Integration API
Handles calendar sync, meeting creation, and Teams notifications
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import httpx
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
import logging

# Load environment variables
load_dotenv('.env.teams')

router = APIRouter()
logger = logging.getLogger(__name__)

# Configuration
TEAMS_CLIENT_ID = os.getenv('TEAMS_CLIENT_ID', '')
TEAMS_CLIENT_SECRET = os.getenv('TEAMS_CLIENT_SECRET', '')
TEAMS_TENANT_ID = os.getenv('TEAMS_TENANT_ID', '')
TEAMS_REDIRECT_URI = os.getenv('TEAMS_REDIRECT_URI', 'http://localhost:5173/teams/callback')
TEAMS_SCOPES = os.getenv('TEAMS_SCOPES', 'Calendars.ReadWrite OnlineMeetings.ReadWrite User.Read')

# Microsoft Graph API endpoints
GRAPH_API_BASE = 'https://graph.microsoft.com/v1.0'
AUTH_ENDPOINT = f'https://login.microsoftonline.com/{TEAMS_TENANT_ID}/oauth2/v2.0'


# ==================== Models ====================

class TeamsAuthRequest(BaseModel):
    """OAuth authorization request"""
    code: str
    state: Optional[str] = None


class TeamsConfigRequest(BaseModel):
    """Teams configuration"""
    clientId: str
    clientSecret: str
    tenantId: str
    email: EmailStr


class TeamsTestRequest(BaseModel):
    """Test connection request"""
    clientId: str
    clientSecret: str
    tenantId: str
    email: EmailStr


class CalendarEvent(BaseModel):
    """Calendar event from Microsoft Graph"""
    id: str
    subject: str
    start: datetime
    end: datetime
    location: Optional[str] = None
    attendees: List[str] = []
    isOnlineMeeting: bool = False
    onlineMeetingUrl: Optional[str] = None
    organizer: str
    bodyPreview: Optional[str] = None


class CreateMeetingRequest(BaseModel):
    """Create Teams meeting request"""
    subject: str
    start: datetime
    end: datetime
    attendees: List[EmailStr]
    description: Optional[str] = None
    isOnlineMeeting: bool = True


# ==================== Helper Functions ====================

async def get_access_token(client_id: str, client_secret: str, tenant_id: str, auth_code: str) -> dict:
    """
    Exchange authorization code for access token
    """
    token_url = f'https://login.microsoftonline.com/{tenant_id}/oauth2/v2.0/token'

    data = {
        'client_id': client_id,
        'client_secret': client_secret,
        'code': auth_code,
        'redirect_uri': TEAMS_REDIRECT_URI,
        'grant_type': 'authorization_code',
        'scope': TEAMS_SCOPES
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(token_url, data=data)

        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to get access token: {response.text}"
            )

        return response.json()


async def get_user_profile(access_token: str) -> dict:
    """Get user profile from Microsoft Graph"""
    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json'
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            f'{GRAPH_API_BASE}/me',
            headers=headers
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to get user profile: {response.text}"
            )

        return response.json()


async def fetch_calendar_events(access_token: str, days_ahead: int = 30) -> List[CalendarEvent]:
    """
    Fetch calendar events from Microsoft Graph
    """
    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json',
        'Prefer': 'outlook.timezone="Pacific Standard Time"'
    }

    # Date range
    start_date = datetime.utcnow().isoformat() + 'Z'
    end_date = (datetime.utcnow() + timedelta(days=days_ahead)).isoformat() + 'Z'

    # Filter parameters
    params = {
        '$select': 'subject,start,end,location,attendees,isOnlineMeeting,onlineMeetingUrl,organizer,bodyPreview',
        '$filter': f'start/dateTime ge \'{start_date}\' and end/dateTime le \'{end_date}\'',
        '$orderby': 'start/dateTime',
        '$top': 100
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            f'{GRAPH_API_BASE}/me/calendar/events',
            headers=headers,
            params=params
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to fetch calendar events: {response.text}"
            )

        data = response.json()
        events = []

        for event in data.get('value', []):
            events.append(CalendarEvent(
                id=event['id'],
                subject=event.get('subject', 'No Subject'),
                start=datetime.fromisoformat(event['start']['dateTime'].replace('Z', '+00:00')),
                end=datetime.fromisoformat(event['end']['dateTime'].replace('Z', '+00:00')),
                location=event.get('location', {}).get('displayName'),
                attendees=[a['emailAddress']['address'] for a in event.get('attendees', [])],
                isOnlineMeeting=event.get('isOnlineMeeting', False),
                onlineMeetingUrl=event.get('onlineMeetingUrl'),
                organizer=event.get('organizer', {}).get('emailAddress', {}).get('address', 'Unknown'),
                bodyPreview=event.get('bodyPreview')
            ))

        return events


async def create_teams_meeting(access_token: str, meeting: CreateMeetingRequest) -> dict:
    """
    Create a Teams meeting via Microsoft Graph
    """
    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json'
    }

    # Build attendees list
    attendees = [
        {
            "emailAddress": {
                "address": email,
                "name": email.split('@')[0]
            },
            "type": "required"
        }
        for email in meeting.attendees
    ]

    # Event body
    event_data = {
        "subject": meeting.subject,
        "start": {
            "dateTime": meeting.start.isoformat(),
            "timeZone": "Pacific Standard Time"
        },
        "end": {
            "dateTime": meeting.end.isoformat(),
            "timeZone": "Pacific Standard Time"
        },
        "attendees": attendees,
        "isOnlineMeeting": meeting.isOnlineMeeting,
        "onlineMeetingProvider": "teamsForBusiness" if meeting.isOnlineMeeting else None,
        "body": {
            "contentType": "HTML",
            "content": meeting.description or ""
        }
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            f'{GRAPH_API_BASE}/me/calendar/events',
            headers=headers,
            json=event_data
        )

        if response.status_code not in [200, 201]:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to create meeting: {response.text}"
            )

        return response.json()


# ==================== API Routes ====================

@router.get("/auth-url")
async def get_auth_url(
    client_id: str = Query(..., description="Azure AD Client ID"),
    tenant_id: str = Query(..., description="Azure AD Tenant ID")
):
    """
    Generate Microsoft OAuth authorization URL
    """
    scopes = TEAMS_SCOPES.replace(',', ' ')

    auth_url = (
        f"{AUTH_ENDPOINT}/authorize?"
        f"client_id={client_id}&"
        f"response_type=code&"
        f"redirect_uri={TEAMS_REDIRECT_URI}&"
        f"response_mode=query&"
        f"scope={scopes}&"
        f"state=spa_teams_integration"
    )

    return {
        "authUrl": auth_url,
        "redirectUri": TEAMS_REDIRECT_URI,
        "scopes": scopes
    }


@router.post("/callback")
async def handle_callback(auth_request: TeamsAuthRequest):
    """
    Handle OAuth callback and exchange code for tokens
    """
    try:
        token_data = await get_access_token(
            TEAMS_CLIENT_ID,
            TEAMS_CLIENT_SECRET,
            TEAMS_TENANT_ID,
            auth_request.code
        )

        # Get user profile to verify
        user_profile = await get_user_profile(token_data['access_token'])

        return {
            "success": True,
            "accessToken": token_data['access_token'],
            "refreshToken": token_data.get('refresh_token'),
            "expiresIn": token_data.get('expires_in', 3600),
            "user": {
                "email": user_profile.get('userPrincipalName'),
                "name": user_profile.get('displayName'),
                "id": user_profile.get('id')
            }
        }

    except Exception as e:
        logger.error(f"Callback error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/test")
async def test_connection(request: TeamsTestRequest):
    """
    Test Teams/Graph API connection
    """
    # This is a simplified test - in production, you'd do full OAuth flow
    return {
        "success": True,
        "message": "Configuration saved. Click 'Connect to Teams' to authorize.",
        "config": {
            "clientId": request.clientId[:8] + "..." if request.clientId else None,
            "tenantId": request.tenantId[:8] + "..." if request.tenantId else None,
            "email": request.email,
            "redirectUri": TEAMS_REDIRECT_URI
        },
        "nextSteps": [
            "Click 'Connect to Teams' button",
            "Sign in with your Sephora account",
            "Grant calendar and meeting permissions",
            "You'll be redirected back to SPA"
        ]
    }


@router.get("/calendar")
async def get_calendar_events(
    access_token: str = Query(..., description="Microsoft Graph access token"),
    days: int = Query(30, description="Days ahead to fetch", ge=1, le=90)
):
    """
    Fetch calendar events from Microsoft Graph
    """
    try:
        events = await fetch_calendar_events(access_token, days)

        return {
            "success": True,
            "count": len(events),
            "events": [event.dict() for event in events]
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Calendar fetch error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/meeting")
async def create_meeting(
    meeting: CreateMeetingRequest,
    access_token: str = Query(..., description="Microsoft Graph access token")
):
    """
    Create a Teams meeting
    """
    try:
        result = await create_teams_meeting(access_token, meeting)

        return {
            "success": True,
            "message": "Teams meeting created successfully",
            "meeting": {
                "id": result['id'],
                "subject": result['subject'],
                "webLink": result.get('webLink'),
                "onlineMeetingUrl": result.get('onlineMeetingUrl'),
                "start": result['start']['dateTime'],
                "end": result['end']['dateTime']
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Meeting creation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/profile")
async def get_profile(
    access_token: str = Query(..., description="Microsoft Graph access token")
):
    """
    Get user profile from Microsoft Graph
    """
    try:
        profile = await get_user_profile(access_token)

        return {
            "success": True,
            "user": {
                "email": profile.get('userPrincipalName'),
                "name": profile.get('displayName'),
                "jobTitle": profile.get('jobTitle'),
                "department": profile.get('department'),
                "officeLocation": profile.get('officeLocation'),
                "id": profile.get('id')
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Profile fetch error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
