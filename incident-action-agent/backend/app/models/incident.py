from sqlalchemy import Column, String, DateTime, Integer, Float, JSON, Text, Enum
from sqlalchemy.sql import func
from app.db.session import Base
import enum


class IncidentSeverity(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class IncidentStatus(str, enum.Enum):
    ACTIVE = "active"
    INVESTIGATING = "investigating"
    MITIGATING = "mitigating"
    RESOLVED = "resolved"
    CLOSED = "closed"


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    severity = Column(Enum(IncidentSeverity), nullable=False, index=True)
    status = Column(Enum(IncidentStatus), nullable=False, index=True)

    # Service info
    service = Column(String, nullable=False, index=True)
    owner = Column(String, nullable=False)
    branch = Column(String, nullable=True)
    runbook_url = Column(String, nullable=True)

    # Alert data
    alert_data = Column(JSON, nullable=False)

    # Logs
    logs = Column(JSON, nullable=True, default=list)

    # Recent deployments
    recent_deployments = Column(JSON, nullable=True, default=list)

    # Related tickets
    related_tickets = Column(JSON, nullable=True, default=list)

    # AI Analysis
    analysis = Column(JSON, nullable=True)

    # Jira ticket
    jira_ticket = Column(JSON, nullable=True)

    # Slack thread
    slack_thread = Column(JSON, nullable=True)

    # Metrics
    mttr = Column(Integer, nullable=True)  # Mean time to resolution in minutes
    impact_score = Column(Integer, nullable=True)  # 0-100

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)
