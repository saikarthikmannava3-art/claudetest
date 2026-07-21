from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.session import Base


class UserCredentials(Base):
    """Store encrypted user credentials for third-party integrations"""
    __tablename__ = "user_credentials"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    # Integration type: github, jira, confluence, teams
    integration_type = Column(String(50), nullable=False)

    # Encrypted credentials (stored as encrypted JSON)
    # For GitHub: {"token": "ghp_xxx"}
    # For Jira: {"email": "user@example.com", "api_token": "xxx", "server": "https://jira.example.com"}
    # For Confluence: {"email": "user@example.com", "api_token": "xxx", "server": "https://confluence.example.com"}
    credentials_encrypted = Column(Text, nullable=False)

    # Metadata
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="credentials")

    def __repr__(self):
        return f"<UserCredentials(user_id={self.user_id}, integration={self.integration_type})>"
