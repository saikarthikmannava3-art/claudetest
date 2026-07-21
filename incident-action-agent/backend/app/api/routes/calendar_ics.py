"""
Calendar .ics Feed Integration
Simple calendar sync using public .ics feeds (no OAuth required)
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl
from typing import List, Optional
from datetime import datetime, timedelta
import httpx
from icalendar import Calendar
import pytz
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


# ==================== Models ====================

class ICSFeedRequest(BaseModel):
    """Request to fetch .ics calendar feed"""
    icsUrl: HttpUrl
    daysAhead: Optional[int] = 30


class CalendarEvent(BaseModel):
    """Calendar event parsed from .ics"""
    uid: str
    summary: str
    start: datetime
    end: datetime
    location: Optional[str] = None
    description: Optional[str] = None
    organizer: Optional[str] = None
    status: Optional[str] = None
    isAllDay: bool = False


class ICSConfigRequest(BaseModel):
    """Save .ics feed configuration"""
    icsUrl: HttpUrl
    autoSync: bool = True
    syncIntervalMinutes: int = 30


# ==================== Helper Functions ====================

def parse_ics_calendar(ics_content: str, days_ahead: int = 30) -> List[CalendarEvent]:
    """
    Parse .ics calendar content and extract events
    """
    try:
        cal = Calendar.from_ical(ics_content)
        events = []

        # Calculate date range
        now = datetime.now(pytz.UTC)
        end_date = now + timedelta(days=days_ahead)

        for component in cal.walk():
            if component.name == "VEVENT":
                try:
                    # Extract event details
                    uid = str(component.get('uid', ''))
                    summary = str(component.get('summary', 'No Title'))

                    # Parse start and end times
                    dtstart = component.get('dtstart')
                    dtend = component.get('dtend')

                    if not dtstart:
                        continue

                    # Handle both datetime and date objects
                    start_dt = dtstart.dt
                    if isinstance(start_dt, datetime):
                        # Already a datetime
                        if start_dt.tzinfo is None:
                            start_dt = pytz.UTC.localize(start_dt)
                        is_all_day = False
                    else:
                        # It's a date, convert to datetime
                        start_dt = datetime.combine(start_dt, datetime.min.time())
                        start_dt = pytz.UTC.localize(start_dt)
                        is_all_day = True

                    # Parse end time
                    if dtend:
                        end_dt = dtend.dt
                        if isinstance(end_dt, datetime):
                            if end_dt.tzinfo is None:
                                end_dt = pytz.UTC.localize(end_dt)
                        else:
                            end_dt = datetime.combine(end_dt, datetime.min.time())
                            end_dt = pytz.UTC.localize(end_dt)
                    else:
                        # Default to 1 hour duration
                        end_dt = start_dt + timedelta(hours=1)

                    # Filter by date range
                    if start_dt > end_date:
                        continue

                    # Extract optional fields
                    location = str(component.get('location', '')) if component.get('location') else None
                    description = str(component.get('description', '')) if component.get('description') else None
                    organizer = str(component.get('organizer', '')) if component.get('organizer') else None
                    status = str(component.get('status', '')) if component.get('status') else None

                    # Clean organizer (remove mailto:)
                    if organizer and organizer.startswith('mailto:'):
                        organizer = organizer.replace('mailto:', '')

                    events.append(CalendarEvent(
                        uid=uid,
                        summary=summary,
                        start=start_dt,
                        end=end_dt,
                        location=location,
                        description=description,
                        organizer=organizer,
                        status=status,
                        isAllDay=is_all_day
                    ))

                except Exception as e:
                    logger.warning(f"Failed to parse event: {e}")
                    continue

        # Sort events by start time
        events.sort(key=lambda x: x.start)

        return events

    except Exception as e:
        logger.error(f"Failed to parse .ics calendar: {e}")
        raise HTTPException(status_code=400, detail=f"Invalid .ics calendar format: {str(e)}")


# ==================== API Endpoints ====================

@router.post("/test-ics")
async def test_ics_feed(request: ICSFeedRequest):
    """
    Test .ics calendar feed and return event count
    """
    try:
        # Fetch .ics file
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(str(request.icsUrl))

            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to fetch .ics feed: HTTP {response.status_code}"
                )

            # Parse calendar
            ics_content = response.text
            events = parse_ics_calendar(ics_content, request.daysAhead)

            # Get next upcoming event
            now = datetime.now(pytz.UTC)
            upcoming_events = [e for e in events if e.start > now]
            next_event = upcoming_events[0] if upcoming_events else None

            return {
                "success": True,
                "message": "Calendar feed connected successfully!",
                "totalEvents": len(events),
                "upcomingEvents": len(upcoming_events),
                "nextEvent": {
                    "summary": next_event.summary,
                    "start": next_event.start.isoformat(),
                    "location": next_event.location
                } if next_event else None
            }

    except httpx.RequestError as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch calendar: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/fetch-ics-events")
async def fetch_ics_events(request: ICSFeedRequest):
    """
    Fetch and parse events from .ics calendar feed
    """
    try:
        # Fetch .ics file
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(str(request.icsUrl))

            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to fetch .ics feed: HTTP {response.status_code}"
                )

            # Parse calendar
            ics_content = response.text
            events = parse_ics_calendar(ics_content, request.daysAhead)

            return {
                "success": True,
                "events": [event.dict() for event in events],
                "count": len(events)
            }

    except httpx.RequestError as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch calendar: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/save-ics-config")
async def save_ics_config(request: ICSConfigRequest):
    """
    Save .ics feed configuration
    (In production, this would save to database)
    """
    try:
        # Test the URL first
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(str(request.icsUrl))

            if response.status_code != 200:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid .ics URL - unable to fetch calendar"
                )

        # In production, save to database
        # For now, just return success
        return {
            "success": True,
            "message": "Calendar configuration saved successfully!",
            "config": {
                "icsUrl": str(request.icsUrl),
                "autoSync": request.autoSync,
                "syncIntervalMinutes": request.syncIntervalMinutes
            }
        }

    except httpx.RequestError:
        raise HTTPException(status_code=400, detail="Unable to access .ics URL")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ics-status")
async def get_ics_status():
    """
    Get current .ics calendar sync status
    """
    # In production, read from database
    # For now, return a default response
    return {
        "configured": False,
        "lastSync": None,
        "nextSync": None,
        "eventCount": 0
    }
