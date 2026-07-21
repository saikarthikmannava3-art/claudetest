"""
Pinned Repositories API - Store user's pinned repos in database
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List
from app.core.security import get_current_user
from app.models.user import User
from app.services.redis_cache import cache
import json

router = APIRouter()


class PinnedRepoRequest(BaseModel):
    full_name: str  # e.g., "Sephora-US-MarTechData/repo-name"
    name: str
    description: str = None


class PinnedRepo(BaseModel):
    full_name: str
    name: str
    description: str = None
    pinned_at: str


def get_cache_key(user_email: str) -> str:
    """Get Redis cache key for user's pinned repos"""
    return f"spa:pinned_repos:{user_email}"


@router.get("/pinned-repos")
async def get_pinned_repos(current_user: User = Depends(get_current_user)):
    """Get all pinned repositories for current user"""
    try:
        cache_key = get_cache_key(current_user.email)

        # Get from cache
        cached_pins = cache.get(cache_key)
        if cached_pins:
            return {
                "success": True,
                "user": current_user.email,
                "pinned_repos": cached_pins
            }

        # No pins found
        return {
            "success": True,
            "user": current_user.email,
            "pinned_repos": []
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/pinned-repos/pin")
async def pin_repository(
    request: PinnedRepoRequest,
    current_user: User = Depends(get_current_user)
):
    """Pin a repository for the current user"""
    try:
        cache_key = get_cache_key(current_user.email)

        # Get current pins
        current_pins = cache.get(cache_key) or []

        # Check if already pinned
        if any(p['full_name'] == request.full_name for p in current_pins):
            return {
                "success": True,
                "message": "Repository already pinned",
                "pinned_repos": current_pins
            }

        # Add new pin
        from datetime import datetime
        new_pin = {
            "full_name": request.full_name,
            "name": request.name,
            "description": request.description,
            "pinned_at": datetime.utcnow().isoformat()
        }
        current_pins.append(new_pin)

        # Save to cache (24 hours)
        cache.set(cache_key, current_pins, ttl=86400)

        return {
            "success": True,
            "message": "Repository pinned successfully",
            "pinned_repos": current_pins
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/pinned-repos/unpin")
async def unpin_repository(
    request: PinnedRepoRequest,
    current_user: User = Depends(get_current_user)
):
    """Unpin a repository for the current user"""
    try:
        cache_key = get_cache_key(current_user.email)

        # Get current pins
        current_pins = cache.get(cache_key) or []

        # Remove the pin
        updated_pins = [p for p in current_pins if p['full_name'] != request.full_name]

        # Save to cache
        cache.set(cache_key, updated_pins, ttl=86400)

        return {
            "success": True,
            "message": "Repository unpinned successfully",
            "pinned_repos": updated_pins
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/pinned-repos/toggle")
async def toggle_pin_repository(
    request: PinnedRepoRequest,
    current_user: User = Depends(get_current_user)
):
    """Toggle pin status for a repository"""
    try:
        cache_key = get_cache_key(current_user.email)

        # Get current pins
        current_pins = cache.get(cache_key) or []

        # Check if already pinned
        is_pinned = any(p['full_name'] == request.full_name for p in current_pins)

        if is_pinned:
            # Unpin
            updated_pins = [p for p in current_pins if p['full_name'] != request.full_name]
            message = "Repository unpinned"
        else:
            # Pin
            from datetime import datetime
            new_pin = {
                "full_name": request.full_name,
                "name": request.name,
                "description": request.description,
                "pinned_at": datetime.utcnow().isoformat()
            }
            updated_pins = current_pins + [new_pin]
            message = "Repository pinned"

        # Save to cache
        cache.set(cache_key, updated_pins, ttl=86400)

        return {
            "success": True,
            "message": message,
            "is_pinned": not is_pinned,
            "pinned_repos": updated_pins
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
