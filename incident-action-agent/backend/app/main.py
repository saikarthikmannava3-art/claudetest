from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging

from app.core.config import settings
from app.core.security_validation import validate_all, print_security_checklist, SecurityValidationError
from app.db.session import engine, Base
from app.models import *  # noqa: F401,F403 — import all models so Base.metadata knows about them
from app.api.routes import auth, incidents, notes, meetings, tasks, quick_links, sprint_goals, quality, websocket, ai_assistant, feedback, chatbot, jira_integration, teams_integration, confluence_integration, team_metrics, github_integration, user_credentials, personal_dashboard, retrospective, repository_ping, monitoring, sprint_planning, readme_sync, pinned_repos, calendar_ics
from app.middleware.rate_limit import RateLimitMiddleware
from app.middleware.error_handler import register_exception_handlers

# Configure logging
logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered personal assistant for Sephora engineering teams",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add rate limiting middleware
app.add_middleware(RateLimitMiddleware)

# Register exception handlers
register_exception_handlers(app)


# Startup event - validate security configuration and create tables
@app.on_event("startup")
async def startup_event():
    """Validate security configuration on application startup."""
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    logger.info(f"Environment: {settings.ENVIRONMENT}")

    try:
        # Run security validation
        validate_all()
        print_security_checklist()
        logger.info("Application startup security checks passed")
    except SecurityValidationError as e:
        logger.error("SECURITY VALIDATION FAILED")
        logger.error(str(e))
        logger.error("\nPlease fix the security issues above before starting the application.")
        logger.error("See SECURITY_INCIDENT_RESPONSE.md for detailed instructions.")
        raise SystemExit(1)

    # Auto-create tables (safe for SQLite local dev)
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created/verified")


# Health check endpoint
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT
    }


# Root endpoint
@app.get("/")
async def root():
    return {
        "message": f"Welcome to {settings.APP_NAME}",
        "version": settings.APP_VERSION,
        "docs": "/api/docs"
    }


# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(user_credentials.router, tags=["User Credentials"])
app.include_router(personal_dashboard.router, prefix="/api/personal", tags=["Personal Dashboard"])
app.include_router(retrospective.router, prefix="/api/retrospective", tags=["Retrospective"])
app.include_router(incidents.router, prefix="/api/incidents", tags=["Incidents"])
app.include_router(notes.router, prefix="/api/notes", tags=["Notes"])
app.include_router(meetings.router, prefix="/api/meetings", tags=["Meetings"])
app.include_router(tasks.router, prefix="/api/tasks", tags=["Tasks"])
app.include_router(quick_links.router, prefix="/api/quick-links", tags=["Quick Links"])
app.include_router(sprint_goals.router, prefix="/api/sprint-goals", tags=["Sprint Goals"])
app.include_router(quality.router, prefix="/api/quality", tags=["Code Quality"])
app.include_router(ai_assistant.router, prefix="/api/ai", tags=["AI Assistant"])
app.include_router(chatbot.router, prefix="/api/chatbot", tags=["Chatbot"])
app.include_router(feedback.router, prefix="/api/feedback", tags=["Feedback"])
app.include_router(jira_integration.router, prefix="/api/integrations/jira", tags=["Jira Integration"])
app.include_router(teams_integration.router, prefix="/api/integrations/teams", tags=["Teams Integration"])
app.include_router(calendar_ics.router, prefix="/api/calendar", tags=["Calendar (.ics Feed)"])
app.include_router(confluence_integration.router, prefix="/api/integrations/confluence", tags=["Confluence Integration"])
app.include_router(github_integration.router, prefix="/api/integrations/github", tags=["GitHub Integration"])
app.include_router(repository_ping.router, prefix="/api/repos", tags=["Repository Ping"])
app.include_router(monitoring.router, prefix="/api/monitoring", tags=["Monitoring & Health"])
app.include_router(team_metrics.router, prefix="/api/team", tags=["Team Metrics"])
app.include_router(sprint_planning.router, prefix="/api/sprint-planning", tags=["Sprint Planning"])
app.include_router(readme_sync.router, prefix="/api/readme-sync", tags=["README Sync"])
app.include_router(pinned_repos.router, prefix="/api", tags=["Pinned Repos"])
app.include_router(websocket.router, prefix="/ws", tags=["WebSocket"])


# Error handlers
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Global exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )


# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    logger.info(f"Shutting down {settings.APP_NAME}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="debug" if settings.DEBUG else "info"
    )
