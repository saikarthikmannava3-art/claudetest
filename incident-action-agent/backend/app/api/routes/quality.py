from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Dict, Any, Optional
import httpx
from datetime import datetime

from app.db.session import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.user import User

router = APIRouter()

# Branch environments
BRANCH_ENVIRONMENTS = {
    "dev": {"name": "Development", "priority": 1},
    "qa": {"name": "QA/Testing", "priority": 2},
    "preview": {"name": "Preview/Staging", "priority": 3},
    "main": {"name": "Production/Main", "priority": 4}
}


@router.get("/overall")
async def get_overall_quality(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get overall code quality metrics across all projects."""
    # Mock data for now - will be replaced with real SonarQube API calls
    return {
        "codebase": {
            "total_projects": 12,
            "passing_quality_gate": 9,
            "avg_coverage": 78.5,
            "total_bugs": 23,
            "total_vulnerabilities": 5,
            "overall_rating": "B"
        },
        "monitoring": {
            "total_alerts": 45,
            "avg_alert_accuracy": 82,
            "noisy_alerts": 8,
            "coverage_gaps": ["background-worker", "cache-service"]
        },
        "logging": {
            "avg_structured_percentage": 85,
            "services_with_tracing": 10,
            "total_services": 12
        }
    }


@router.get("/services")
async def get_all_services_quality(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get code quality metrics for all services."""
    # Mock data for now
    return [
        {
            "service_name": "api-gateway",
            "repository": "github.com/sephora/api-gateway",
            "branch": "main",
            "last_scan": datetime.utcnow().isoformat(),
            "metrics": {
                "quality_gate": "passed",
                "bugs": 3,
                "reliability_rating": "A",
                "vulnerabilities": 0,
                "security_rating": "A",
                "code_smells": 45,
                "coverage": 85.0,
                "maintainability_rating": "A"
            }
        },
        {
            "service_name": "payment-service",
            "repository": "github.com/sephora/payment-service",
            "branch": "main",
            "last_scan": datetime.utcnow().isoformat(),
            "metrics": {
                "quality_gate": "failed",
                "bugs": 8,
                "reliability_rating": "C",
                "vulnerabilities": 2,
                "security_rating": "C",
                "code_smells": 78,
                "coverage": 65.0,
                "maintainability_rating": "C"
            }
        }
    ]


@router.get("/service/{service_name}")
async def get_service_quality(
    service_name: str,
    branch: Optional[str] = "main",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get detailed quality metrics for a specific service and branch."""
    # This will integrate with SonarQube API
    return {
        "service_name": service_name,
        "branch": branch,
        "last_scan": datetime.utcnow().isoformat(),
        "metrics": {
            "quality_gate": "passed",
            "bugs": 3,
            "vulnerabilities": 0,
            "code_smells": 45,
            "coverage": 85.0
        }
    }


@router.get("/branches/health")
async def get_branch_health(
    service_name: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get health status for all branch environments (dev, qa, preview, main)."""
    branch_health = {}

    for branch_key, branch_info in BRANCH_ENVIRONMENTS.items():
        # Mock health data - will be replaced with real health checks
        health_status = {
            "branch": branch_key,
            "name": branch_info["name"],
            "priority": branch_info["priority"],
            "status": "healthy",  # healthy, degraded, down
            "services": []
        }

        # If service_name is provided, get health for that specific service
        if service_name:
            health_status["services"].append({
                "service_name": service_name,
                "status": "healthy",
                "response_time_ms": 125,
                "error_rate": 0.02,
                "last_deployment": datetime.utcnow().isoformat(),
                "uptime_percentage": 99.9
            })
        else:
            # Get health for all services
            health_status["services"] = [
                {
                    "service_name": "api-gateway",
                    "status": "healthy",
                    "response_time_ms": 125,
                    "error_rate": 0.02,
                    "last_deployment": datetime.utcnow().isoformat(),
                    "uptime_percentage": 99.9
                },
                {
                    "service_name": "payment-service",
                    "status": "degraded",
                    "response_time_ms": 350,
                    "error_rate": 2.5,
                    "last_deployment": datetime.utcnow().isoformat(),
                    "uptime_percentage": 98.5
                }
            ]

        branch_health[branch_key] = health_status

    return branch_health


@router.post("/branches/{branch}/cleanup")
async def cleanup_branch(
    branch: str,
    service_name: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Cleanup a specific branch environment."""
    if branch not in BRANCH_ENVIRONMENTS:
        raise HTTPException(status_code=400, detail=f"Invalid branch: {branch}")

    # Mock cleanup operation
    return {
        "status": "success",
        "branch": branch,
        "service": service_name or "all",
        "actions_performed": [
            "Cleared cache",
            "Restarted services",
            "Cleaned up old deployments"
        ],
        "timestamp": datetime.utcnow().isoformat()
    }


@router.post("/actions/update-logs")
async def update_logs(
    service_name: str,
    branch: Optional[str] = "main",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update logging configuration for a service."""
    return {
        "status": "success",
        "service": service_name,
        "branch": branch,
        "action": "update_logs",
        "message": f"Logs updated for {service_name} on {branch} branch"
    }


@router.post("/actions/create-alert-ticket")
async def create_alert_ticket(
    service_name: str,
    branch: Optional[str] = "main",
    alert_details: Optional[Dict[str, Any]] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a Jira ticket for an alert."""
    # This will integrate with Jira API
    return {
        "status": "success",
        "service": service_name,
        "branch": branch,
        "ticket_key": "ALERT-123",
        "ticket_url": f"{settings.JIRA_URL}/browse/ALERT-123",
        "message": f"Alert ticket created for {service_name}"
    }


@router.post("/actions/update-readme")
async def update_readme(
    service_name: str,
    branch: Optional[str] = "main",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update README file for a service."""
    return {
        "status": "success",
        "service": service_name,
        "branch": branch,
        "action": "update_readme",
        "message": f"README updated for {service_name} on {branch} branch"
    }
