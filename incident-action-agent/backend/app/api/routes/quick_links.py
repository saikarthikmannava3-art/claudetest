from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import uuid

from app.db.session import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.quick_link import QuickLink
from app.schemas.quick_link import QuickLinkCreate, QuickLinkUpdate, QuickLinkResponse

router = APIRouter()


@router.get("", response_model=List[QuickLinkResponse])
async def get_quick_links(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(select(QuickLink).filter(QuickLink.user_id == current_user.id).order_by(QuickLink.order))
    return result.scalars().all()


@router.post("", response_model=QuickLinkResponse, status_code=status.HTTP_201_CREATED)
async def create_quick_link(link_data: QuickLinkCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_link = QuickLink(id=str(uuid.uuid4()), user_id=current_user.id, **link_data.model_dump())
    db.add(new_link)
    await db.commit()
    await db.refresh(new_link)
    return new_link


@router.patch("/{link_id}", response_model=QuickLinkResponse)
async def update_quick_link(link_id: str, link_data: QuickLinkUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(select(QuickLink).filter(QuickLink.id == link_id, QuickLink.user_id == current_user.id))
    link = result.scalar_one_or_none()
    if not link:
        raise HTTPException(status_code=404, detail="Quick link not found")

    for field, value in link_data.model_dump(exclude_unset=True).items():
        setattr(link, field, value)

    await db.commit()
    await db.refresh(link)
    return link


@router.delete("/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_quick_link(link_id: str, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(select(QuickLink).filter(QuickLink.id == link_id, QuickLink.user_id == current_user.id))
    link = result.scalar_one_or_none()
    if not link:
        raise HTTPException(status_code=404, detail="Quick link not found")

    await db.delete(link)
    await db.commit()
    return None
