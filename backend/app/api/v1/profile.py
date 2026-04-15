"""Profile API routes."""
from __future__ import annotations

import uuid
from typing import Any

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.logging import get_logger
from app.models.user_profile import UserProfile
from app.schemas.common import APIResponse
from app.schemas.profile import ProfileCreate, ProfileRead

router = APIRouter(prefix="/profile", tags=["profile"])
logger = get_logger()


@router.get("")
async def get_profile(session_id: str = Query(...), db: AsyncSession = Depends(get_db)) -> Any:
    """Get the user profile for a session."""
    try:
        result = await db.execute(
            select(UserProfile).where(UserProfile.session_id == session_id)
        )
        profile = result.scalars().first()
        if not profile:
            return APIResponse.fail("Profile not found").model_dump(mode="json")
        return APIResponse.ok(ProfileRead.model_validate(profile).model_dump(mode="json")).model_dump(mode="json")
    except Exception as exc:
        logger.error("get_profile_error", error=str(exc))
        return APIResponse.fail("Failed to retrieve profile.").model_dump(mode="json")


@router.post("")
async def upsert_profile(body: ProfileCreate, db: AsyncSession = Depends(get_db)) -> Any:
    """Create or update a user profile (upsert by session_id)."""
    try:
        result = await db.execute(
            select(UserProfile).where(UserProfile.session_id == body.session_id)
        )
        profile = result.scalars().first()

        if profile:
            for field in ["name", "state", "occupation", "income_bracket", "gender", "category", "languages"]:
                val = getattr(body, field, None)
                if val is not None:
                    setattr(profile, field, val)
        else:
            profile = UserProfile(
                id=str(uuid.uuid4()),
                session_id=body.session_id,
                name=body.name,
                state=body.state,
                occupation=body.occupation,
                income_bracket=body.income_bracket,
                gender=body.gender,
                category=body.category,
                languages=body.languages,
            )
            db.add(profile)

        await db.flush()
        await db.refresh(profile)
        return APIResponse.ok(ProfileRead.model_validate(profile).model_dump(mode="json")).model_dump(mode="json")
    except Exception as exc:
        logger.error("upsert_profile_error", error=str(exc))
        return APIResponse.fail("Failed to save profile.").model_dump(mode="json")
