from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.reminder import ReminderType, ReminderFrequency, ReminderStatus


class ReminderBase(BaseModel):
    title: str
    message: str
    reminder_type: ReminderType
    scheduled_time: datetime
    frequency: ReminderFrequency = ReminderFrequency.ONCE
    teams_channel: Optional[str] = None
    teams_recipients: List[str] = []
    related_to: Optional[str] = None
    related_type: Optional[str] = None


class ReminderCreate(ReminderBase):
    pass


class ReminderUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    scheduled_time: Optional[datetime] = None
    frequency: Optional[ReminderFrequency] = None
    teams_channel: Optional[str] = None
    teams_recipients: Optional[List[str]] = None
    status: Optional[ReminderStatus] = None


class ReminderResponse(ReminderBase):
    id: str
    user_id: str
    status: ReminderStatus
    sent_at: Optional[datetime] = None
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
