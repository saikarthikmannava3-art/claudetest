from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class SprintGoalBase(BaseModel):
    title: str
    description: Optional[str] = None
    progress: int = 0
    sprint_number: int
    start_date: datetime
    end_date: datetime
    status: str = "active"


class SprintGoalCreate(SprintGoalBase):
    pass


class SprintGoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    progress: Optional[int] = None
    status: Optional[str] = None


class SprintGoalResponse(SprintGoalBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
