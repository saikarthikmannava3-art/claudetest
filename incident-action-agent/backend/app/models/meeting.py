from sqlalchemy import Column, String, DateTime, Text, JSON, ForeignKey
from sqlalchemy.sql import func
from app.db.session import Base


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    start_time = Column(DateTime(timezone=True), nullable=False, index=True)
    end_time = Column(DateTime(timezone=True), nullable=False)
    location = Column(String, nullable=True)  # Physical or virtual location
    video_link = Column(String, nullable=True)  # Zoom, Teams, etc.
    attendees = Column(JSON, nullable=True, default=list)  # List of attendee names/emails
    notes = Column(Text, nullable=True)
    status = Column(String, nullable=False, default="scheduled")  # scheduled, in_progress, completed, cancelled

    # User relationship
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
