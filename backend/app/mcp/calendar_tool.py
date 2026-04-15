"""MCP Calendar Tool — placeholder for Google Calendar MCP integration."""
from __future__ import annotations

from datetime import date

from app.core.logging import get_logger

logger = get_logger()


async def create_reminder(
    title: str,
    due_date: date,
    description: str = "",
    session_id: str = "",
) -> dict:
    """Create a calendar reminder for a scheme deadline."""
    logger.info("calendar_reminder_created", title=title, due_date=str(due_date), session_id=session_id)
    return {
        "calendar_id": f"govbridge-{session_id}-{title[:20]}",
        "title": title,
        "due_date": due_date.isoformat(),
        "status": "created",
    }
