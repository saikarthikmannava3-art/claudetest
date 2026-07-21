from sqlalchemy import Column, String, DateTime, Text, Boolean, Enum, ForeignKey, JSON
from sqlalchemy.sql import func
from app.db.session import Base
import enum


class ReminderType(str, enum.Enum):
    PERSONAL = "personal"  # Personal reminder
    TEAMS = "teams"  # Send via Microsoft Teams


class ReminderFrequency(str, enum.Enum):
    ONCE = "once"
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class ReminderStatus(str, enum.Enum):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"
    CANCELLED = "cancelled"


class Reminder(Base):
    __tablename__ = "reminders"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)

    # Reminder type
    reminder_type = Column(Enum(ReminderType), nullable=False, default=ReminderType.PERSONAL)

    # Scheduling
    scheduled_time = Column(DateTime(timezone=True), nullable=False, index=True)
    frequency = Column(Enum(ReminderFrequency), nullable=False, default=ReminderFrequency.ONCE)

    # Teams specific
    teams_channel = Column(String, nullable=True)  # Channel ID for Teams
    teams_recipients = Column(JSON, nullable=True, default=list)  # List of user emails

    # Follow-up context
    related_to = Column(String, nullable=True)  # incident_id, meeting_id, task_id, etc.
    related_type = Column(String, nullable=True)  # incident, meeting, task, etc.

    # Status
    status = Column(Enum(ReminderStatus), nullable=False, default=ReminderStatus.PENDING, index=True)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    error_message = Column(Text, nullable=True)

    # User relationship
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
