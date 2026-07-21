from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Literal, Optional, List
from datetime import datetime, timedelta
import logging
import json
from pathlib import Path
import uuid
import os

router = APIRouter()

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Feedback storage path
FEEDBACK_DIR = Path("data/feedback")
FEEDBACK_DIR.mkdir(parents=True, exist_ok=True)
FEEDBACK_FILE = FEEDBACK_DIR / "feedback_log.jsonl"

# Screenshot upload path
SCREENSHOT_DIR = Path("uploads/feedback/screenshots")
SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)


class FeedbackRequest(BaseModel):
    type: Literal['bug', 'feature', 'ux', 'data', 'other']
    sentiment: Literal['positive', 'neutral', 'negative']
    text: str
    page: str
    module: str
    user: str
    environment: str
    timestamp: datetime
    # Dynamic fields
    expected_behavior: Optional[str] = None
    actual_behavior: Optional[str] = None
    steps_to_reproduce: Optional[str] = None
    feature_description: Optional[str] = None
    use_case_details: Optional[str] = None


class FeedbackResponse(BaseModel):
    success: bool
    message: str
    feedback_id: str


@router.post("/submit", response_model=FeedbackResponse)
async def submit_feedback(
    sentiment: str = Form(...),
    type: str = Form(...),
    text: str = Form(...),
    page: str = Form(...),
    module: str = Form(...),
    user: str = Form(...),
    timestamp: str = Form(...),
    environment: str = Form(...),
    screenshot: Optional[UploadFile] = File(None),
    expectedBehavior: Optional[str] = Form(None),
    actualBehavior: Optional[str] = Form(None),
    stepsToReproduce: Optional[str] = Form(None),
    featureDescription: Optional[str] = Form(None),
    useCaseDetails: Optional[str] = Form(None),
):
    """
    Submit user feedback with optional screenshot and dynamic fields.

    Features:
    - File upload support for screenshots
    - Dynamic fields based on feedback type
    - Auto-captured metadata
    - Reference ID generation
    - Persistent storage
    """
    try:
        # Generate reference ID
        timestamp_str = datetime.now().strftime('%Y%m%d')
        unique_id = str(uuid.uuid4())[:8].upper()
        reference_id = f"FB-{timestamp_str}-{unique_id}"

        # Save screenshot if provided
        screenshot_path = None
        if screenshot:
            filename = f"{reference_id}_{screenshot.filename}"
            filepath = SCREENSHOT_DIR / filename

            with open(filepath, "wb") as f:
                content = await screenshot.read()
                f.write(content)

            screenshot_path = str(filepath)

        # Create feedback record
        feedback_record = {
            "reference_id": reference_id,
            "sentiment": sentiment,
            "type": type,
            "text": text,
            "page": page,
            "module": module,
            "user": user,
            "timestamp": timestamp,
            "environment": environment,
            "screenshot_path": screenshot_path,
            # Dynamic fields
            "expected_behavior": expectedBehavior,
            "actual_behavior": actualBehavior,
            "steps_to_reproduce": stepsToReproduce,
            "feature_description": featureDescription,
            "use_case_details": useCaseDetails,
            # Admin fields
            "status": "new",
            "assigned_to": None,
            "duplicate_of": None,
            "internal_notes": None,
            # AI fields (will be populated async)
            "ai_summary": None,
            "ai_category": None,
            "ai_urgency": None,
            "ai_suggested_owner": None,
        }

        # Log to application logger
        logger.info(
            f"Feedback received | ID: {reference_id} | "
            f"Type: {type} | Sentiment: {sentiment} | "
            f"Module: {module} | User: {user}"
        )

        # Save to JSONL file for persistent storage
        with open(FEEDBACK_FILE, "a") as f:
            f.write(json.dumps(feedback_record) + "\n")

        return FeedbackResponse(
            success=True,
            message="Thank you for your feedback!",
            feedback_id=reference_id
        )

    except Exception as e:
        logger.error(f"Error processing feedback: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/list")
async def list_feedback(
    limit: int = 50,
    offset: int = 0,
    status: Optional[str] = None,
    type: Optional[str] = None,
    module: Optional[str] = None,
):
    """List all feedback with filters (admin only)"""
    try:
        if not FEEDBACK_FILE.exists():
            return {"success": True, "total": 0, "count": 0, "feedback": []}

        feedbacks = []
        with open(FEEDBACK_FILE, "r") as f:
            for line in f:
                feedbacks.append(json.loads(line))

        # Apply filters
        if status:
            feedbacks = [f for f in feedbacks if f.get('status') == status]
        if type:
            feedbacks = [f for f in feedbacks if f.get('type') == type]
        if module:
            feedbacks = [f for f in feedbacks if f.get('module') == module]

        # Sort by timestamp (newest first)
        feedbacks.sort(key=lambda x: x.get('timestamp', ''), reverse=True)

        # Pagination
        total = len(feedbacks)
        feedbacks = feedbacks[offset:offset + limit]

        return {
            "success": True,
            "total": total,
            "count": len(feedbacks),
            "feedback": feedbacks
        }

    except Exception as e:
        logger.error(f"List feedback error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats")
async def get_feedback_stats():
    """Get feedback statistics for admin dashboard"""
    try:
        if not FEEDBACK_FILE.exists():
            return {
                "success": True,
                "stats": {
                    "total": 0,
                    "new_24h": 0,
                    "status_breakdown": {},
                    "type_breakdown": {},
                    "module_breakdown": {},
                    "sentiment_breakdown": {},
                }
            }

        feedbacks = []
        with open(FEEDBACK_FILE, "r") as f:
            for line in f:
                feedbacks.append(json.loads(line))

        total = len(feedbacks)

        # Status breakdown
        status_breakdown = {}
        for f in feedbacks:
            status = f.get('status', 'new')
            status_breakdown[status] = status_breakdown.get(status, 0) + 1

        # Type breakdown
        type_breakdown = {}
        for f in feedbacks:
            fb_type = f.get('type', 'other')
            type_breakdown[fb_type] = type_breakdown.get(fb_type, 0) + 1

        # Module breakdown
        module_breakdown = {}
        for f in feedbacks:
            module = f.get('module', 'Unknown')
            module_breakdown[module] = module_breakdown.get(module, 0) + 1

        # Sentiment breakdown
        sentiment_breakdown = {}
        for f in feedbacks:
            sentiment = f.get('sentiment', 'neutral')
            sentiment_breakdown[sentiment] = sentiment_breakdown.get(sentiment, 0) + 1

        # New feedback in last 24h
        now = datetime.now()
        new_24h = sum(
            1 for f in feedbacks
            if (now - datetime.fromisoformat(f.get('timestamp', now.isoformat()))).days < 1
        )

        return {
            "success": True,
            "stats": {
                "total": total,
                "new_24h": new_24h,
                "status_breakdown": status_breakdown,
                "type_breakdown": type_breakdown,
                "module_breakdown": module_breakdown,
                "sentiment_breakdown": sentiment_breakdown,
            }
        }

    except Exception as e:
        logger.error(f"Stats error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{reference_id}/status")
async def update_feedback_status(
    reference_id: str,
    status: str,
    assigned_to: Optional[str] = None,
    internal_notes: Optional[str] = None,
):
    """Update feedback status (admin only)"""
    try:
        if not FEEDBACK_FILE.exists():
            raise HTTPException(status_code=404, detail="No feedback found")

        feedbacks = []
        with open(FEEDBACK_FILE, "r") as f:
            for line in f:
                feedbacks.append(json.loads(line))

        # Find and update feedback
        found = False
        for feedback in feedbacks:
            if feedback.get('reference_id') == reference_id:
                feedback['status'] = status
                if assigned_to:
                    feedback['assigned_to'] = assigned_to
                if internal_notes:
                    feedback['internal_notes'] = internal_notes
                found = True
                break

        if not found:
            raise HTTPException(status_code=404, detail="Feedback not found")

        # Write back to file
        with open(FEEDBACK_FILE, "w") as f:
            for feedback in feedbacks:
                f.write(json.dumps(feedback) + "\n")

        logger.info(f"Feedback {reference_id} updated to status: {status}")

        return {
            "success": True,
            "message": "Feedback updated successfully"
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Update status error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{reference_id}/duplicate")
async def mark_duplicate(reference_id: str, duplicate_of: str):
    """Mark feedback as duplicate (admin only)"""
    try:
        if not FEEDBACK_FILE.exists():
            raise HTTPException(status_code=404, detail="No feedback found")

        feedbacks = []
        with open(FEEDBACK_FILE, "r") as f:
            for line in f:
                feedbacks.append(json.loads(line))

        # Find and update feedback
        found = False
        for feedback in feedbacks:
            if feedback.get('reference_id') == reference_id:
                feedback['status'] = 'duplicate'
                feedback['duplicate_of'] = duplicate_of
                found = True
                break

        if not found:
            raise HTTPException(status_code=404, detail="Feedback not found")

        # Write back to file
        with open(FEEDBACK_FILE, "w") as f:
            for feedback in feedbacks:
                f.write(json.dumps(feedback) + "\n")

        logger.info(f"Feedback {reference_id} marked as duplicate of {duplicate_of}")

        return {
            "success": True,
            "message": "Feedback marked as duplicate"
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Mark duplicate error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/trends")
async def get_feedback_trends(days: int = 7):
    """Get feedback trends for admin dashboard"""
    try:
        if not FEEDBACK_FILE.exists():
            return {
                "success": True,
                "trends": {
                    "daily_counts": {},
                    "top_complaints": [],
                    "top_features": [],
                    "pain_points_by_module": {}
                }
            }

        feedbacks = []
        with open(FEEDBACK_FILE, "r") as f:
            for line in f:
                feedbacks.append(json.loads(line))

        now = datetime.now()

        # Daily counts for last N days
        daily_counts = {}
        for i in range(days):
            date = (now - timedelta(days=i)).strftime('%Y-%m-%d')
            daily_counts[date] = 0

        for fb in feedbacks:
            fb_date = datetime.fromisoformat(fb.get('timestamp', '')).strftime('%Y-%m-%d')
            if fb_date in daily_counts:
                daily_counts[fb_date] += 1

        # Pain points by module (negative sentiment + bugs)
        pain_points_by_module = {}
        for fb in feedbacks:
            if fb.get('sentiment') == 'negative' or fb.get('type') == 'bug':
                module = fb.get('module', 'Unknown')
                pain_points_by_module[module] = pain_points_by_module.get(module, 0) + 1

        # Top features requested (mock - would need AI clustering)
        top_features = []
        feature_requests = [f for f in feedbacks if f.get('type') == 'feature']
        top_features = feature_requests[-5:]  # Last 5 feature requests

        # Top complaints (mock - would need AI clustering)
        bug_reports = [f for f in feedbacks if f.get('type') == 'bug']
        top_complaints = bug_reports[-5:]  # Last 5 bug reports

        return {
            "success": True,
            "trends": {
                "daily_counts": daily_counts,
                "top_complaints": [{"issue": b.get('text', '')[:50], "count": 1} for b in top_complaints],
                "top_features": [{"feature": f.get('text', '')[:50], "count": 1} for f in top_features],
                "pain_points_by_module": pain_points_by_module
            }
        }

    except Exception as e:
        logger.error(f"Trends error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/all")
async def get_all_feedback():
    """
    Get all feedback submissions for admin review.
    """
    try:
        if not FEEDBACK_FILE.exists():
            return {"feedbacks": []}

        feedbacks = []
        with open(FEEDBACK_FILE, "r") as f:
            for line in f:
                feedbacks.append(json.loads(line))

        # Sort by timestamp (newest first)
        feedbacks.sort(key=lambda x: x["timestamp"], reverse=True)

        return {"feedbacks": feedbacks}

    except Exception as e:
        logger.error(f"Error fetching all feedback: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch feedback")
