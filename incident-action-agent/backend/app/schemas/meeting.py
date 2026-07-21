from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class MeetingBase(BaseModel):
    title: str
    description: Optional[str] = None
    start_time: datetime
    end_time: datetime
    location: Optional[str] = None
    video_link: Optional[str] = None
    attendees: List[str] = []
    notes: Optional[str] = None
    status: str = "scheduled"


class MeetingCreate(MeetingBase):
    pass


class MeetingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    location: Optional[str] = None
    video_link: Optional[str] = None
    attendees: Optional[List[str]] = None
    notes: Optional[str] = None
    status: Optional[str] = None


class MeetingResponse(MeetingBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
