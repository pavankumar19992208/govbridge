"""Scheme routes — search, save, retrieve.

All routes are ``async def`` and use SQLAlchemy async sessions.
Google services used here: Gemini API (via orchestrator), Google Search Grounding.
"""
from __future__ import annotations

import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents import orchestrator
from app.core.database import get_db
from app.core.logging import get_logger
from app.models.scheme import SavedScheme
from app.schemas.common import APIResponse
from app.schemas.scheme import (
    SaveSchemeRequest,
    SchemeResult,
    SchemeSearchRequest,
)

router = APIRouter(prefix="/schemes", tags=["schemes"])
logger = get_logger()


@router.post("/search")
async def search_schemes(request: Request, body: SchemeSearchRequest) -> Any:
    """Search for government schemes using multi-agent orchestration."""
    try:
        result = await orchestrator.run(
            query=body.query,
            profile=body.profile,
            language=body.language,
            session_id=body.session_id,
            exclude_ids=body.exclude_ids,
        )
        return APIResponse.ok(result).model_dump(mode="json")
    except Exception as exc:
        logger.error("search_error", error=str(exc), session_id=body.session_id)
        
        # Determine if it's a quota issue to show a specific error
        error_msg = str(exc)
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
            ui_msg = "Google Gemini Quota Exhausted. Please check your API Key limits."
        elif "API key not valid" in error_msg:
            ui_msg = "The provided Google API key is invalid."
        else:
            ui_msg = f"Search failed: {error_msg}"
            
        return APIResponse.fail(ui_msg).model_dump(mode="json")


@router.post("/save")
async def save_scheme(body: SaveSchemeRequest, db: AsyncSession = Depends(get_db)) -> dict:
    """Save a scheme to the user's saved list.

    Idempotent — saving the same scheme_id for the same session_id twice
    returns ``already_existed=True`` on the second call.
    """
    try:
        existing = await db.execute(
            select(SavedScheme).where(
                SavedScheme.session_id == body.session_id,
                SavedScheme.scheme_id == body.scheme_id,
            )
        )
        if existing.scalars().first():
            return APIResponse.ok({"saved": True, "already_existed": True}).model_dump(mode="json")

        saved = SavedScheme(
            id=str(uuid.uuid4()),
            session_id=body.session_id,
            scheme_id=body.scheme_id,
            scheme_name=body.scheme_data.name,
            scheme_data=body.scheme_data.model_dump(mode="json"),
        )
        db.add(saved)
        await db.commit()  # persist to DB — required for data durability
        await db.refresh(saved)
        return APIResponse.ok({"saved": True}).model_dump(mode="json")
    except Exception as exc:
        await db.rollback()
        logger.error("save_scheme_error", error=str(exc))
        return APIResponse.fail("Failed to save scheme.").model_dump(mode="json")


@router.get("/saved")
async def get_saved_schemes(
    session_id: str = Query(...), db: AsyncSession = Depends(get_db)
) -> dict:
    """Get all saved schemes for a session, ordered newest first."""
    try:
        result = await db.execute(
            select(SavedScheme)
            .where(SavedScheme.session_id == session_id)
            .order_by(SavedScheme.saved_at.desc())
        )
        rows = result.scalars().all()
        schemes = [SchemeResult(**row.scheme_data) for row in rows]
        return APIResponse.ok(schemes).model_dump(mode="json")
    except Exception as exc:
        logger.error("get_saved_error", error=str(exc))
        return APIResponse.fail("Failed to retrieve saved schemes.").model_dump(mode="json")


@router.get("/{scheme_id}")
async def get_scheme(
    scheme_id: str,
    session_id: str = Query(...),
    language: str = Query(default="en"),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Get a specific scheme by ID (from saved schemes)."""
    try:
        result = await db.execute(
            select(SavedScheme).where(
                SavedScheme.session_id == session_id,
                SavedScheme.scheme_id == scheme_id,
            )
        )
        row = result.scalars().first()
        if not row:
            raise HTTPException(status_code=404, detail="Scheme not found")
        scheme = SchemeResult(**row.scheme_data)
        return APIResponse.ok(scheme).model_dump(mode="json")
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("get_scheme_error", error=str(exc))
        return APIResponse.fail("Failed to retrieve scheme.").model_dump(mode="json")
