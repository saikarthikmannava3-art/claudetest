"""
Retrospective Dashboard API Routes
Collect feedback from team members and create action items
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid

router = APIRouter()


class FeedbackItem(BaseModel):
    category: str  # "went_well", "needs_improvement", "action_items"
    content: str
    author: str
    likes: int = 0
    created_at: str = datetime.now().isoformat()


class ActionItem(BaseModel):
    title: str
    description: str
    assignee: Optional[str] = None
    dueDate: Optional[str] = None
    priority: str = "Medium"  # Low, Medium, High, Critical
    status: str = "Open"  # Open, In Progress, Done
    created_from_feedback: Optional[str] = None


class RetrospectiveSession(BaseModel):
    id: str = str(uuid.uuid4())
    sprint_name: str
    team: str
    facilitator: str
    date: str
    status: str = "active"  # active, completed
    feedback_items: List[FeedbackItem] = []
    action_items: List[ActionItem] = []


# In-memory storage (replace with database in production)
retrospective_sessions = {}


@router.post("/sessions")
async def create_retrospective_session(session_data: dict):
    """Create a new retrospective session"""
    session = RetrospectiveSession(
        sprint_name=session_data.get("sprint_name", "Current Sprint"),
        team=session_data.get("team", "Marvels"),
        facilitator=session_data.get("facilitator", "Sai Karthik Mannava"),
        date=session_data.get("date", datetime.now().isoformat()),
    )

    retrospective_sessions[session.id] = session

    return {
        "success": True,
        "session": session.dict()
    }


@router.get("/sessions")
async def get_retrospective_sessions(team: Optional[str] = None):
    """Get all retrospective sessions, optionally filtered by team"""
    sessions = list(retrospective_sessions.values())

    if team:
        sessions = [s for s in sessions if s.team == team]

    # Sort by date, most recent first
    sessions.sort(key=lambda x: x.date, reverse=True)

    return {
        "success": True,
        "total": len(sessions),
        "sessions": [s.dict() for s in sessions]
    }


@router.get("/sessions/{session_id}")
async def get_retrospective_session(session_id: str):
    """Get a specific retrospective session"""
    session = retrospective_sessions.get(session_id)

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    return {
        "success": True,
        "session": session.dict()
    }


@router.post("/sessions/{session_id}/feedback")
async def add_feedback(session_id: str, feedback: FeedbackItem):
    """Add feedback to a retrospective session"""
    session = retrospective_sessions.get(session_id)

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session.feedback_items.append(feedback)

    return {
        "success": True,
        "message": "Feedback added successfully",
        "session": session.dict()
    }


@router.post("/sessions/{session_id}/feedback/{feedback_index}/like")
async def like_feedback(session_id: str, feedback_index: int):
    """Like a feedback item"""
    session = retrospective_sessions.get(session_id)

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    if feedback_index >= len(session.feedback_items):
        raise HTTPException(status_code=404, detail="Feedback item not found")

    session.feedback_items[feedback_index].likes += 1

    return {
        "success": True,
        "likes": session.feedback_items[feedback_index].likes
    }


@router.post("/sessions/{session_id}/action-items")
async def add_action_item(session_id: str, action_item: ActionItem):
    """Add an action item to a retrospective session"""
    session = retrospective_sessions.get(session_id)

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session.action_items.append(action_item)

    return {
        "success": True,
        "message": "Action item created successfully",
        "session": session.dict()
    }


@router.put("/sessions/{session_id}/action-items/{action_index}")
async def update_action_item(session_id: str, action_index: int, updates: dict):
    """Update an action item"""
    session = retrospective_sessions.get(session_id)

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    if action_index >= len(session.action_items):
        raise HTTPException(status_code=404, detail="Action item not found")

    action_item = session.action_items[action_index]

    # Update fields
    for field, value in updates.items():
        if hasattr(action_item, field):
            setattr(action_item, field, value)

    return {
        "success": True,
        "action_item": action_item.dict()
    }


@router.post("/sessions/{session_id}/complete")
async def complete_retrospective(session_id: str):
    """Mark a retrospective session as completed"""
    session = retrospective_sessions.get(session_id)

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session.status = "completed"

    return {
        "success": True,
        "message": "Retrospective session marked as completed",
        "session": session.dict()
    }


@router.get("/action-items")
async def get_all_action_items(team: Optional[str] = None, status: Optional[str] = None):
    """Get all action items across all retrospectives"""
    all_action_items = []

    for session in retrospective_sessions.values():
        if team and session.team != team:
            continue

        for action in session.action_items:
            if status and action.status != status:
                continue

            all_action_items.append({
                **action.dict(),
                "session_id": session.id,
                "sprint_name": session.sprint_name,
                "team": session.team
            })

    return {
        "success": True,
        "total": len(all_action_items),
        "action_items": all_action_items
    }


@router.get("/templates/categories")
async def get_feedback_categories():
    """Get standard retrospective categories"""
    return {
        "success": True,
        "categories": [
            {
                "id": "went_well",
                "name": "What Went Well",
                "description": "Things that went well during the sprint",
                "color": "green",
                "emoji": "✅"
            },
            {
                "id": "needs_improvement",
                "name": "What Needs Improvement",
                "description": "Things that could be improved",
                "color": "orange",
                "emoji": "⚠️"
            },
            {
                "id": "action_items",
                "name": "Action Items",
                "description": "Concrete actions to take in the next sprint",
                "color": "blue",
                "emoji": "🎯"
            },
            {
                "id": "kudos",
                "name": "Kudos",
                "description": "Appreciation for team members",
                "color": "purple",
                "emoji": "🎉"
            }
        ]
    }


# Create a demo retrospective session
demo_session = RetrospectiveSession(
    id="demo-retro-1",
    sprint_name="Sprint 2026.06",
    team="Marvels",
    facilitator="Sai Karthik Mannava",
    date=datetime.now().isoformat(),
    status="active",
    feedback_items=[
        FeedbackItem(
            category="went_well",
            content="Great collaboration on the DP-CMS enhancement",
            author="Suneel Kumar",
            likes=5
        ),
        FeedbackItem(
            category="went_well",
            content="Successfully delivered NBO enhancements ahead of schedule",
            author="Team Member 2",
            likes=8
        ),
        FeedbackItem(
            category="needs_improvement",
            content="Need better documentation for the recommendation engine",
            author="Team Member 3",
            likes=3
        ),
        FeedbackItem(
            category="needs_improvement",
            content="Code reviews taking too long",
            author="Sai Karthik Mannava",
            likes=6
        ),
    ],
    action_items=[
        ActionItem(
            title="Create comprehensive documentation for recommendation engine",
            description="Write detailed docs covering architecture, APIs, and usage examples",
            assignee="Team Member 2",
            dueDate="2026-03-20",
            priority="High",
            status="Open",
            created_from_feedback="needs_improvement"
        ),
        ActionItem(
            title="Implement automated code review reminders",
            description="Set up Slack bot to remind team members about pending PRs",
            assignee="Suneel Kumar",
            dueDate="2026-03-15",
            priority="Medium",
            status="In Progress"
        )
    ]
)

retrospective_sessions[demo_session.id] = demo_session
