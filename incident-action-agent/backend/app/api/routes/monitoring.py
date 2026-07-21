"""
Production Monitoring and Metrics - Prometheus-compatible metrics
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from prometheus_client import Counter, Histogram, Gauge, generate_latest, CONTENT_TYPE_LATEST
from fastapi.responses import Response
import psutil
import time

router = APIRouter()

# Prometheus metrics
http_requests_total = Counter(
    'spa_http_requests_total',
    'Total HTTP requests',
    ['method', 'endpoint', 'status']
)

http_request_duration_seconds = Histogram(
    'spa_http_request_duration_seconds',
    'HTTP request duration in seconds',
    ['method', 'endpoint']
)

github_api_calls_total = Counter(
    'spa_github_api_calls_total',
    'Total GitHub API calls',
    ['endpoint', 'status']
)

jira_api_calls_total = Counter(
    'spa_jira_api_calls_total',
    'Total Jira API calls',
    ['endpoint', 'status']
)

redis_cache_hits_total = Counter(
    'spa_redis_cache_hits_total',
    'Total Redis cache hits'
)

redis_cache_misses_total = Counter(
    'spa_redis_cache_misses_total',
    'Total Redis cache misses'
)

active_users_gauge = Gauge(
    'spa_active_users',
    'Number of active users'
)

db_connections_gauge = Gauge(
    'spa_db_connections',
    'Number of active database connections'
)

ml_recommendations_total = Counter(
    'spa_ml_recommendations_total',
    'Total ML recommendations generated',
    ['status']
)

test_runs_total = Counter(
    'spa_test_runs_total',
    'Total E2E test runs',
    ['status']
)


class HealthCheckResponse(BaseModel):
    """Detailed health check response"""
    status: str
    version: str
    uptime_seconds: float
    timestamp: str
    checks: Dict[str, dict]


class SystemMetricsResponse(BaseModel):
    """System resource metrics"""
    cpu_percent: float
    memory_percent: float
    memory_used_mb: float
    memory_total_mb: float
    disk_percent: float
    disk_used_gb: float
    disk_total_gb: float


# Track application start time
APP_START_TIME = time.time()


@router.get("/health/detailed", response_model=HealthCheckResponse)
async def detailed_health_check():
    """
    Comprehensive health check with all service dependencies

    Checks:
    - Database connection
    - Redis connection
    - GitHub API access
    - Jira API access
    - Disk space
    - Memory usage
    """
    from app.core.config import settings
    from app.services.redis_cache import cache
    import httpx

    checks = {}
    overall_status = "healthy"

    # Database check
    try:
        from app.db.session import SessionLocal
        db = SessionLocal()
        db.execute("SELECT 1")
        db.close()
        checks["database"] = {"status": "healthy", "message": "Connected"}
    except Exception as e:
        checks["database"] = {"status": "unhealthy", "message": str(e)}
        overall_status = "degraded"

    # Redis check
    if cache.enabled:
        try:
            cache.redis_client.ping()
            checks["redis"] = {"status": "healthy", "message": "Connected"}
        except Exception as e:
            checks["redis"] = {"status": "degraded", "message": f"Redis unavailable: {e}"}
            # Redis failure is non-critical (cache falls back)
    else:
        checks["redis"] = {"status": "degraded", "message": "Redis not configured"}

    # GitHub API check
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(
                "https://api.github.com/rate_limit",
                headers={"Authorization": f"token {settings.GITHUB_TOKEN}"}
            )
            if response.status_code == 200:
                rate_limit = response.json()
                remaining = rate_limit["rate"]["remaining"]
                checks["github_api"] = {
                    "status": "healthy" if remaining > 100 else "degraded",
                    "message": f"Rate limit: {remaining}/5000 remaining"
                }
            else:
                checks["github_api"] = {"status": "unhealthy", "message": f"HTTP {response.status_code}"}
                overall_status = "degraded"
    except Exception as e:
        checks["github_api"] = {"status": "unhealthy", "message": str(e)}
        overall_status = "degraded"

    # Jira API check
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(
                f"{settings.JIRA_SERVER}/rest/api/2/myself",
                headers={"Authorization": f"Bearer {settings.JIRA_API_TOKEN}"},
                verify=False,
            )
            if response.status_code == 200:
                checks["jira_api"] = {"status": "healthy", "message": "Connected"}
            else:
                checks["jira_api"] = {"status": "unhealthy", "message": f"HTTP {response.status_code}"}
                overall_status = "degraded"
    except Exception as e:
        checks["jira_api"] = {"status": "unhealthy", "message": str(e)}
        overall_status = "degraded"

    # Disk space check
    try:
        disk = psutil.disk_usage('/')
        disk_percent = disk.percent
        if disk_percent > 90:
            checks["disk_space"] = {"status": "critical", "message": f"{disk_percent}% used"}
            overall_status = "unhealthy"
        elif disk_percent > 80:
            checks["disk_space"] = {"status": "degraded", "message": f"{disk_percent}% used"}
            overall_status = "degraded" if overall_status == "healthy" else overall_status
        else:
            checks["disk_space"] = {"status": "healthy", "message": f"{disk_percent}% used"}
    except Exception as e:
        checks["disk_space"] = {"status": "unknown", "message": str(e)}

    # Memory check
    try:
        memory = psutil.virtual_memory()
        memory_percent = memory.percent
        if memory_percent > 90:
            checks["memory"] = {"status": "critical", "message": f"{memory_percent}% used"}
            overall_status = "unhealthy"
        elif memory_percent > 80:
            checks["memory"] = {"status": "degraded", "message": f"{memory_percent}% used"}
            overall_status = "degraded" if overall_status == "healthy" else overall_status
        else:
            checks["memory"] = {"status": "healthy", "message": f"{memory_percent}% used"}
    except Exception as e:
        checks["memory"] = {"status": "unknown", "message": str(e)}

    # Calculate uptime
    uptime_seconds = time.time() - APP_START_TIME

    return {
        "status": overall_status,
        "version": settings.APP_VERSION,
        "uptime_seconds": uptime_seconds,
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "checks": checks
    }


@router.get("/metrics/system", response_model=SystemMetricsResponse)
async def get_system_metrics():
    """Get current system resource usage"""
    cpu_percent = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage('/')

    return {
        "cpu_percent": cpu_percent,
        "memory_percent": memory.percent,
        "memory_used_mb": memory.used / (1024 * 1024),
        "memory_total_mb": memory.total / (1024 * 1024),
        "disk_percent": disk.percent,
        "disk_used_gb": disk.used / (1024 * 1024 * 1024),
        "disk_total_gb": disk.total / (1024 * 1024 * 1024)
    }


@router.get("/metrics/prometheus")
async def prometheus_metrics():
    """
    Prometheus-compatible metrics endpoint

    Scrape this endpoint with Prometheus:
    ```yaml
    scrape_configs:
      - job_name: 'spa'
        scrape_interval: 30s
        static_configs:
          - targets: ['localhost:8000']
        metrics_path: '/api/monitoring/metrics/prometheus'
    ```
    """
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)


@router.get("/metrics/application")
async def get_application_metrics():
    """Get application-specific metrics"""
    from app.services.redis_cache import cache

    uptime_seconds = time.time() - APP_START_TIME

    # Get cache stats
    cache_stats = {
        "enabled": cache.enabled,
        "hits": 0,  # TODO: Implement cache hit/miss tracking
        "misses": 0,
        "hit_rate": 0.0
    }

    if cache.enabled:
        try:
            info = cache.redis_client.info("stats")
            cache_stats["hits"] = info.get("keyspace_hits", 0)
            cache_stats["misses"] = info.get("keyspace_misses", 0)
            total = cache_stats["hits"] + cache_stats["misses"]
            cache_stats["hit_rate"] = (cache_stats["hits"] / total * 100) if total > 0 else 0.0
        except:
            pass

    return {
        "success": True,
        "uptime_seconds": uptime_seconds,
        "uptime_human": str(timedelta(seconds=int(uptime_seconds))),
        "cache": cache_stats,
        "metrics": {
            "http_requests": "See /api/monitoring/metrics/prometheus",
            "github_api_calls": "See /api/monitoring/metrics/prometheus",
            "jira_api_calls": "See /api/monitoring/metrics/prometheus"
        }
    }


@router.get("/health/readiness")
async def readiness_check():
    """
    Kubernetes readiness probe

    Returns 200 if service is ready to accept traffic
    Returns 503 if service is not ready (DB down, etc.)
    """
    try:
        # Quick DB check
        from app.db.session import SessionLocal
        db = SessionLocal()
        db.execute("SELECT 1")
        db.close()

        return {"status": "ready"}
    except Exception as e:
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail="Service not ready")


@router.get("/health/liveness")
async def liveness_check():
    """
    Kubernetes liveness probe

    Returns 200 if service is alive
    Returns 500 if service should be restarted
    """
    # Simple check - if we can respond, we're alive
    return {"status": "alive"}


@router.get("/health/startup")
async def startup_check():
    """
    Kubernetes startup probe

    Returns 200 when service has completed startup
    """
    # Check if enough time has passed for initialization
    uptime = time.time() - APP_START_TIME

    if uptime < 5:  # Still starting up
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail="Service still starting")

    return {"status": "started", "uptime_seconds": uptime}


@router.get("/debug/config")
async def debug_config():
    """
    Debug endpoint - show non-sensitive configuration

    WARNING: Only enable in development!
    """
    from app.core.config import settings

    if settings.ENVIRONMENT == "production":
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Not found")

    return {
        "environment": settings.ENVIRONMENT,
        "debug": settings.DEBUG,
        "app_name": settings.APP_NAME,
        "app_version": settings.APP_VERSION,
        "cors_origins": settings.allowed_origins_list,
        "github_org": settings.GITHUB_ORG,
        "jira_server": settings.JIRA_SERVER,
        "okta_domain": settings.OKTA_DOMAIN,
        "redis": {
            "host": getattr(settings, 'REDIS_HOST', 'localhost'),
            "port": getattr(settings, 'REDIS_PORT', 6379),
            "enabled": True  # Check Redis connection
        },
        "database": {
            "url": settings.DATABASE_URL.split('@')[-1] if '@' in settings.DATABASE_URL else "configured"
        }
    }
