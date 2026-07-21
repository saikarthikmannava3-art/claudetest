from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from sqlalchemy import select
from datetime import timedelta
import uuid

from app.core.config import settings
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    get_current_user
)
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, Token
from app.services.okta_auth import register_okta_oauth, get_okta_user_info

router = APIRouter()

# Initialize Okta OAuth
okta_oauth = register_okta_oauth()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user."""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Create new user
    new_user = User(
        id=str(uuid.uuid4()),
        email=user_data.email,
        name=user_data.name,
        hashed_password=get_password_hash(user_data.password),
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """Login with email and password."""
    # Demo user credentials (no database needed)
    DEMO_USERS = {
        "demo@sephora.com": "demo123",
        "saikarthik.mannava@sephora.com": "demo123",
    }

    # Check demo users first (no database needed)
    if form_data.username in DEMO_USERS and form_data.password == DEMO_USERS[form_data.username]:
        # Create access token for demo user
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": form_data.username}, expires_delta=access_token_expires
        )
        # Return token with user info
        user_info = {
            "id": "demo-1" if form_data.username == "demo@sephora.com" else "sai-1",
            "name": "Demo User" if form_data.username == "demo@sephora.com" else "Sai Karthik Mannava",
            "email": form_data.username
        }
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": user_info
        }

    # For production: database authentication would go here
    # For now, reject all non-demo users
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Incorrect email or password",
        headers={"WWW-Authenticate": "Bearer"},
    )


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information."""
    return current_user


# Okta OAuth Endpoints
@router.get("/okta/login")
async def okta_login(request: Request):
    """Initiate Okta OAuth login flow"""
    if not okta_oauth:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Okta authentication is not configured"
        )

    redirect_uri = settings.OKTA_REDIRECT_URI
    return await okta_oauth.authorize_redirect(request, redirect_uri)


@router.get("/okta/callback")
async def okta_callback(request: Request, db: Session = Depends(get_db)):
    """Handle Okta OAuth callback"""
    if not okta_oauth:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Okta authentication is not configured"
        )

    try:
        # Get token from Okta
        token = await okta_oauth.authorize_access_token(request)

        # Get user info from Okta
        user_info = await get_okta_user_info(token['access_token'])

        if not user_info:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Failed to get user information from Okta"
            )

        # Check if user exists in database
        user = db.query(User).filter(User.email == user_info['email']).first()

        if not user:
            # Create new user from Okta info
            user = User(
                id=user_info['sub'],  # Use Okta user ID
                email=user_info['email'],
                name=user_info.get('name', user_info['email']),
                hashed_password=get_password_hash(str(uuid.uuid4())),  # Random password (won't be used)
                is_active=True,
            )
            db.add(user)
            db.commit()
            db.refresh(user)

        # Create access token
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )

        # Redirect to frontend with token
        frontend_url = settings.ALLOWED_ORIGINS.split(',')[0]
        return RedirectResponse(url=f"{frontend_url}/auth/callback?token={access_token}")

    except Exception as e:
        print(f"Okta callback error: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Authentication failed: {str(e)}"
        )


@router.get("/okta/status")
def okta_status():
    """Check if Okta authentication is configured"""
    return {
        "configured": okta_oauth is not None,
        "domain": settings.OKTA_DOMAIN if settings.OKTA_DOMAIN else None,
    }
