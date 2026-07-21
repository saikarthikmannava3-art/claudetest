from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from typing import List, Optional
from datetime import datetime, timedelta
import uuid

from app.db.session import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.incident import Incident, IncidentSeverity, IncidentStatus
from app.schemas.incident import (
    IncidentCreate,
    IncidentUpdate,
    IncidentResponse,
    IncidentMetrics
)

router = APIRouter()


@router.get("", response_model=List[IncidentResponse])
async def get_incidents(
    limit: int = Query(100, ge=1, le=1000),
    skip: int = Query(0, ge=0),
    severity: Optional[IncidentSeverity] = None,
    status: Optional[IncidentStatus] = None,
    service: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all incidents with optional filters."""
    query = select(Incident)

    # Apply filters
    if severity:
        query = query.filter(Incident.severity == severity)
    if status:
        query = query.filter(Incident.status == status)
    if service:
        query = query.filter(Incident.service == service)

    # Order by created_at descending
    query = query.order_by(desc(Incident.created_at)).offset(skip).limit(limit)

    result = await db.execute(query)
    incidents = result.scalars().all()

    return incidents


@router.get("/{incident_id}", response_model=IncidentResponse)
async def get_incident(
    incident_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific incident by ID."""
    result = await db.execute(select(Incident).filter(Incident.id == incident_id))
    incident = result.scalar_one_or_none()

    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found"
        )

    return incident


@router.post("", response_model=IncidentResponse, status_code=status.HTTP_201_CREATED)
async def create_incident(
    incident_data: IncidentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new incident."""
    new_incident = Incident(
        id=f"inc-{uuid.uuid4().hex[:8]}",
        **incident_data.model_dump()
    )

    db.add(new_incident)
    await db.commit()
    await db.refresh(new_incident)

    return new_incident


@router.patch("/{incident_id}", response_model=IncidentResponse)
async def update_incident(
    incident_id: str,
    incident_data: IncidentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an existing incident."""
    result = await db.execute(select(Incident).filter(Incident.id == incident_id))
    incident = result.scalar_one_or_none()

    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found"
        )

    # Update fields
    update_data = incident_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(incident, field, value)

    await db.commit()
    await db.refresh(incident)

    return incident


@router.delete("/{incident_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_incident(
    incident_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an incident."""
    result = await db.execute(select(Incident).filter(Incident.id == incident_id))
    incident = result.scalar_one_or_none()

    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found"
        )

    await db.delete(incident)
    await db.commit()

    return None


@router.get("/metrics/summary", response_model=IncidentMetrics)
async def get_incident_metrics(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get incident metrics and analytics."""
    # Total incidents
    total_result = await db.execute(select(func.count(Incident.id)))
    total_incidents = total_result.scalar()

    # Active incidents
    active_result = await db.execute(
        select(func.count(Incident.id)).filter(
            Incident.status.in_([IncidentStatus.ACTIVE, IncidentStatus.INVESTIGATING, IncidentStatus.MITIGATING])
        )
    )
    active_incidents = active_result.scalar()

    # Incidents today
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_result = await db.execute(
        select(func.count(Incident.id)).filter(Incident.created_at >= today)
    )
    incidents_today = today_result.scalar()

    # Incidents this week
    week_ago = datetime.utcnow() - timedelta(days=7)
    week_result = await db.execute(
        select(func.count(Incident.id)).filter(Incident.created_at >= week_ago)
    )
    incidents_this_week = week_result.scalar()

    # Average MTTR
    mttr_result = await db.execute(
        select(func.avg(Incident.mttr)).filter(Incident.mttr.isnot(None))
    )
    avg_mttr = mttr_result.scalar() or 0

    # Resolution rate (resolved/total)
    resolved_result = await db.execute(
        select(func.count(Incident.id)).filter(Incident.status == IncidentStatus.RESOLVED)
    )
    resolved = resolved_result.scalar()
    resolution_rate = (resolved / total_incidents * 100) if total_incidents > 0 else 0

    # By severity
    by_severity = {}
    for severity in IncidentSeverity:
        severity_result = await db.execute(
            select(func.count(Incident.id)).filter(Incident.severity == severity)
        )
        by_severity[severity.value] = severity_result.scalar()

    # By service
    service_result = await db.execute(
        select(Incident.service, func.count(Incident.id)).group_by(Incident.service)
    )
    by_service = {row[0]: row[1] for row in service_result.all()}

    # Trend data (last 7 days)
    trend_data = []
    for i in range(6, -1, -1):
        day_start = (datetime.utcnow() - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)

        count_result = await db.execute(
            select(func.count(Incident.id)).filter(
                Incident.created_at >= day_start,
                Incident.created_at < day_end
            )
        )
        count = count_result.scalar()

        mttr_day_result = await db.execute(
            select(func.avg(Incident.mttr)).filter(
                Incident.created_at >= day_start,
                Incident.created_at < day_end,
                Incident.mttr.isnot(None)
            )
        )
        avg_mttr_day = mttr_day_result.scalar() or 0

        trend_data.append({
            "date": day_start.strftime("%Y-%m-%d"),
            "count": count,
            "avg_mttr": round(avg_mttr_day, 2)
        })

    return IncidentMetrics(
        total_incidents=total_incidents,
        active_incidents=active_incidents,
        incidents_today=incidents_today,
        incidents_this_week=incidents_this_week,
        avg_mttr=round(avg_mttr, 2),
        resolution_rate=round(resolution_rate, 2),
        by_severity=by_severity,
        by_service=by_service,
        trend_data=trend_data
    )
