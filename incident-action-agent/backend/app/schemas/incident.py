from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.models.incident import IncidentSeverity, IncidentStatus


class IncidentBase(BaseModel):
    title: str
    description: str
    severity: IncidentSeverity
    status: IncidentStatus
    service: str
    owner: str
    branch: Optional[str] = None
    runbook_url: Optional[str] = None


class IncidentCreate(IncidentBase):
    alert_data: Dict[str, Any]
    logs: Optional[List[Dict[str, Any]]] = []
    recent_deployments: Optional[List[Dict[str, Any]]] = []
    related_tickets: Optional[List[Dict[str, Any]]] = []


class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[IncidentSeverity] = None
    status: Optional[IncidentStatus] = None
    analysis: Optional[Dict[str, Any]] = None
    jira_ticket: Optional[Dict[str, Any]] = None
    slack_thread: Optional[Dict[str, Any]] = None
    mttr: Optional[int] = None
    impact_score: Optional[int] = None
    resolved_at: Optional[datetime] = None


class IncidentResponse(IncidentBase):
    id: str
    alert_data: Dict[str, Any]
    logs: List[Dict[str, Any]]
    recent_deployments: List[Dict[str, Any]]
    related_tickets: List[Dict[str, Any]]
    analysis: Optional[Dict[str, Any]] = None
    jira_ticket: Optional[Dict[str, Any]] = None
    slack_thread: Optional[Dict[str, Any]] = None
    mttr: Optional[int] = None
    impact_score: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None

    # Backwards compatibility - aliasing for frontend
    alert: Dict[str, Any]

    class Config:
        from_attributes = True

    def __init__(self, **data):
        if 'alert_data' in data and 'alert' not in data:
            data['alert'] = data['alert_data']
        super().__init__(**data)


class IncidentMetrics(BaseModel):
    total_incidents: int
    active_incidents: int
    incidents_today: int
    incidents_this_week: int
    avg_mttr: float
    resolution_rate: float
    by_severity: Dict[str, int]
    by_service: Dict[str, int]
    trend_data: List[Dict[str, Any]]
