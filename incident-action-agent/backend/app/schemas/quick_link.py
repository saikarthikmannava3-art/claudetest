from pydantic import BaseModel, HttpUrl
from typing import Optional
from datetime import datetime


class QuickLinkBase(BaseModel):
    title: str
    url: str
    category: str
    icon: Optional[str] = None
    order: int = 0


class QuickLinkCreate(QuickLinkBase):
    pass


class QuickLinkUpdate(BaseModel):
    title: Optional[str] = None
    url: Optional[str] = None
    category: Optional[str] = None
    icon: Optional[str] = None
    order: Optional[int] = None


class QuickLinkResponse(QuickLinkBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
