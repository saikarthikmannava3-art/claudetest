from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import uuid

from app.db.session import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.sprint_goal import SprintGoal
from app.schemas.sprint_goal import SprintGoalCreate, SprintGoalUpdate, SprintGoalResponse

router = APIRouter()


@router.get("", response_model=List[SprintGoalResponse])
async def get_sprint_goals(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(select(SprintGoal).filter(SprintGoal.user_id == current_user.id).order_by(SprintGoal.start_date.desc()))
    return result.scalars().all()


@router.post("", response_model=SprintGoalResponse, status_code=status.HTTP_201_CREATED)
async def create_sprint_goal(goal_data: SprintGoalCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_goal = SprintGoal(id=str(uuid.uuid4()), user_id=current_user.id, **goal_data.model_dump())
    db.add(new_goal)
    await db.commit()
    await db.refresh(new_goal)
    return new_goal


@router.patch("/{goal_id}", response_model=SprintGoalResponse)
async def update_sprint_goal(goal_id: str, goal_data: SprintGoalUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(select(SprintGoal).filter(SprintGoal.id == goal_id, SprintGoal.user_id == current_user.id))
    goal = result.scalar_one_or_none()
    if not goal:
        raise HTTPException(status_code=404, detail="Sprint goal not found")

    for field, value in goal_data.model_dump(exclude_unset=True).items():
        setattr(goal, field, value)

    await db.commit()
    await db.refresh(goal)
    return goal


@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_sprint_goal(goal_id: str, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(select(SprintGoal).filter(SprintGoal.id == goal_id, SprintGoal.user_id == current_user.id))
    goal = result.scalar_one_or_none()
    if not goal:
        raise HTTPException(status_code=404, detail="Sprint goal not found")

    await db.delete(goal)
    await db.commit()
    return None
