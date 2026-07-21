from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.user_credentials import UserCredentials
from app.schemas.user_credentials import (
    UserCredentialsCreate,
    UserCredentialsResponse,
    UserIntegrationsStatus,
)
from app.services.encryption import CredentialsEncryption
from app.core.security import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/user-credentials", tags=["user-credentials"])


@router.post("/", response_model=UserCredentialsResponse, status_code=status.HTTP_201_CREATED)
async def create_or_update_credentials(
    credentials_data: UserCredentialsCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Create or update user credentials for an integration.
    Credentials are encrypted before storage.
    """
    # Validate integration type
    valid_types = ["github", "jira", "confluence", "teams"]
    if credentials_data.integration_type not in valid_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid integration type. Must be one of: {', '.join(valid_types)}",
        )

    # Encrypt credentials
    try:
        encrypted_creds = CredentialsEncryption.encrypt_credentials(
            credentials_data.credentials
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to encrypt credentials: {str(e)}",
        )

    # Check if credentials already exist for this user and integration
    existing_creds = (
        db.query(UserCredentials)
        .filter(
            UserCredentials.user_id == current_user.id,
            UserCredentials.integration_type == credentials_data.integration_type,
        )
        .first()
    )

    if existing_creds:
        # Update existing credentials
        existing_creds.credentials_encrypted = encrypted_creds
        existing_creds.is_active = True
        db.commit()
        db.refresh(existing_creds)
        return existing_creds
    else:
        # Create new credentials
        new_creds = UserCredentials(
            user_id=current_user.id,
            integration_type=credentials_data.integration_type,
            credentials_encrypted=encrypted_creds,
            is_active=True,
        )
        db.add(new_creds)
        db.commit()
        db.refresh(new_creds)
        return new_creds


@router.get("/status", response_model=UserIntegrationsStatus)
async def get_integrations_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get status of all integrations for the current user.
    Returns which integrations are configured (without exposing credentials).
    """
    credentials = (
        db.query(UserCredentials)
        .filter(UserCredentials.user_id == current_user.id)
        .all()
    )

    status_dict = {
        "github": None,
        "jira": None,
        "confluence": None,
        "teams": None,
    }

    for cred in credentials:
        if cred.integration_type in status_dict:
            status_dict[cred.integration_type] = UserCredentialsResponse(
                id=cred.id,
                user_id=cred.user_id,
                integration_type=cred.integration_type,
                is_active=cred.is_active,
                created_at=cred.created_at,
                updated_at=cred.updated_at,
                has_credentials=True,
            )

    return UserIntegrationsStatus(**status_dict)


@router.get("/{integration_type}/decrypt")
async def get_decrypted_credentials(
    integration_type: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get decrypted credentials for a specific integration.
    This endpoint should be used internally by backend services only.
    """
    credentials = (
        db.query(UserCredentials)
        .filter(
            UserCredentials.user_id == current_user.id,
            UserCredentials.integration_type == integration_type,
            UserCredentials.is_active == True,
        )
        .first()
    )

    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No credentials found for {integration_type} integration",
        )

    try:
        decrypted_creds = CredentialsEncryption.decrypt_credentials(
            credentials.credentials_encrypted
        )
        return {
            "integration_type": integration_type,
            "credentials": decrypted_creds,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to decrypt credentials: {str(e)}",
        )


@router.delete("/{integration_type}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_credentials(
    integration_type: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Delete credentials for a specific integration.
    """
    credentials = (
        db.query(UserCredentials)
        .filter(
            UserCredentials.user_id == current_user.id,
            UserCredentials.integration_type == integration_type,
        )
        .first()
    )

    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No credentials found for {integration_type} integration",
        )

    db.delete(credentials)
    db.commit()

    return None
