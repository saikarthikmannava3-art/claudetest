"""
Microsoft Graph API Service - Outlook, Teams, OneDrive integration
"""
import httpx
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from app.core.config import settings


class MicrosoftGraphService:
    """Service for interacting with Microsoft Graph API"""

    GRAPH_API_BASE = "https://graph.microsoft.com/v1.0"

    def __init__(self, access_token: str):
        self.access_token = access_token
        self.headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }

    async def get_user_profile(self) -> Dict[str, Any]:
        """Get current user's profile"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                f"{self.GRAPH_API_BASE}/me",
                headers=self.headers
            )
            response.raise_for_status()
            return response.json()

    # ==================== Outlook Email ====================

    async def get_emails(
        self,
        folder: str = "inbox",
        limit: int = 20,
        unread_only: bool = False
    ) -> List[Dict[str, Any]]:
        """
        Get emails from a folder

        Args:
            folder: inbox, sent, drafts, deleted
            limit: Number of emails to retrieve
            unread_only: Only get unread emails
        """
        async with httpx.AsyncClient(timeout=30.0) as client:
            url = f"{self.GRAPH_API_BASE}/me/mailFolders/{folder}/messages"

            params = {
                "$top": limit,
                "$orderby": "receivedDateTime desc",
                "$select": "id,subject,from,receivedDateTime,isRead,bodyPreview,importance"
            }

            if unread_only:
                params["$filter"] = "isRead eq false"

            response = await client.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            data = response.json()

            return data.get("value", [])

    async def get_email_details(self, email_id: str) -> Dict[str, Any]:
        """Get full email details including body"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                f"{self.GRAPH_API_BASE}/me/messages/{email_id}",
                headers=self.headers
            )
            response.raise_for_status()
            return response.json()

    async def send_email(
        self,
        to: List[str],
        subject: str,
        body: str,
        body_type: str = "HTML",
        cc: List[str] = None,
        attachments: List[Dict] = None
    ) -> Dict[str, Any]:
        """
        Send an email

        Args:
            to: List of recipient email addresses
            subject: Email subject
            body: Email body
            body_type: "HTML" or "Text"
            cc: CC recipients
            attachments: List of attachment dicts
        """
        message = {
            "subject": subject,
            "body": {
                "contentType": body_type,
                "content": body
            },
            "toRecipients": [
                {"emailAddress": {"address": email}} for email in to
            ]
        }

        if cc:
            message["ccRecipients"] = [
                {"emailAddress": {"address": email}} for email in cc
            ]

        if attachments:
            message["attachments"] = attachments

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{self.GRAPH_API_BASE}/me/sendMail",
                headers=self.headers,
                json={"message": message, "saveToSentItems": "true"}
            )
            response.raise_for_status()
            return {"success": True, "message": "Email sent"}

    async def mark_as_read(self, email_id: str) -> Dict[str, Any]:
        """Mark email as read"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.patch(
                f"{self.GRAPH_API_BASE}/me/messages/{email_id}",
                headers=self.headers,
                json={"isRead": True}
            )
            response.raise_for_status()
            return response.json()

    async def delete_email(self, email_id: str) -> Dict[str, Any]:
        """Delete an email"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.delete(
                f"{self.GRAPH_API_BASE}/me/messages/{email_id}",
                headers=self.headers
            )
            response.raise_for_status()
            return {"success": True, "message": "Email deleted"}

    # ==================== Calendar ====================

    async def get_calendar_events(
        self,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """
        Get calendar events

        Args:
            start_date: Start date filter (defaults to today)
            end_date: End date filter (defaults to 7 days from now)
            limit: Number of events to retrieve
        """
        if not start_date:
            start_date = datetime.now()
        if not end_date:
            end_date = start_date + timedelta(days=7)

        async with httpx.AsyncClient(timeout=30.0) as client:
            params = {
                "$top": limit,
                "$orderby": "start/dateTime",
                "$filter": f"start/dateTime ge '{start_date.isoformat()}' and start/dateTime le '{end_date.isoformat()}'",
                "$select": "id,subject,start,end,organizer,attendees,location,isOnlineMeeting,webLink"
            }

            response = await client.get(
                f"{self.GRAPH_API_BASE}/me/calendar/events",
                headers=self.headers,
                params=params
            )
            response.raise_for_status()
            data = response.json()
            return data.get("value", [])

    async def create_calendar_event(
        self,
        subject: str,
        start: datetime,
        end: datetime,
        attendees: List[str] = None,
        body: str = "",
        location: str = "",
        is_online_meeting: bool = False
    ) -> Dict[str, Any]:
        """Create a calendar event"""
        event = {
            "subject": subject,
            "start": {
                "dateTime": start.isoformat(),
                "timeZone": "UTC"
            },
            "end": {
                "dateTime": end.isoformat(),
                "timeZone": "UTC"
            },
            "body": {
                "contentType": "HTML",
                "content": body
            },
            "location": {
                "displayName": location
            },
            "isOnlineMeeting": is_online_meeting
        }

        if attendees:
            event["attendees"] = [
                {
                    "emailAddress": {"address": email},
                    "type": "required"
                } for email in attendees
            ]

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{self.GRAPH_API_BASE}/me/calendar/events",
                headers=self.headers,
                json=event
            )
            response.raise_for_status()
            return response.json()

    # ==================== Teams ====================

    async def get_teams(self) -> List[Dict[str, Any]]:
        """Get user's teams"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                f"{self.GRAPH_API_BASE}/me/joinedTeams",
                headers=self.headers
            )
            response.raise_for_status()
            data = response.json()
            return data.get("value", [])

    async def get_team_channels(self, team_id: str) -> List[Dict[str, Any]]:
        """Get channels in a team"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                f"{self.GRAPH_API_BASE}/teams/{team_id}/channels",
                headers=self.headers
            )
            response.raise_for_status()
            data = response.json()
            return data.get("value", [])

    async def get_channel_messages(
        self,
        team_id: str,
        channel_id: str,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get messages from a Teams channel"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            params = {"$top": limit, "$orderby": "createdDateTime desc"}
            response = await client.get(
                f"{self.GRAPH_API_BASE}/teams/{team_id}/channels/{channel_id}/messages",
                headers=self.headers,
                params=params
            )
            response.raise_for_status()
            data = response.json()
            return data.get("value", [])

    async def send_team_message(
        self,
        team_id: str,
        channel_id: str,
        message: str
    ) -> Dict[str, Any]:
        """Send a message to a Teams channel"""
        message_data = {
            "body": {
                "content": message,
                "contentType": "html"
            }
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{self.GRAPH_API_BASE}/teams/{team_id}/channels/{channel_id}/messages",
                headers=self.headers,
                json=message_data
            )
            response.raise_for_status()
            return response.json()

    # ==================== OneDrive ====================

    async def get_drive_items(
        self,
        folder_id: Optional[str] = None,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get items from OneDrive"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            if folder_id:
                url = f"{self.GRAPH_API_BASE}/me/drive/items/{folder_id}/children"
            else:
                url = f"{self.GRAPH_API_BASE}/me/drive/root/children"

            params = {"$top": limit}
            response = await client.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            data = response.json()
            return data.get("value", [])

    async def search_drive(self, query: str) -> List[Dict[str, Any]]:
        """Search OneDrive files"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                f"{self.GRAPH_API_BASE}/me/drive/root/search(q='{query}')",
                headers=self.headers
            )
            response.raise_for_status()
            data = response.json()
            return data.get("value", [])

    # ==================== Notifications ====================

    async def get_notifications(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get user notifications"""
        async with httpx.AsyncClient(timeout=30.0) as client:
            params = {"$top": limit, "$orderby": "createdDateTime desc"}
            response = await client.get(
                f"{self.GRAPH_API_BASE}/me/notifications",
                headers=self.headers,
                params=params
            )

            # Notifications API might not be available
            if response.status_code == 404:
                return []

            response.raise_for_status()
            data = response.json()
            return data.get("value", [])
