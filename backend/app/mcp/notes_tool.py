"""MCP Notes Tool — saves scheme summaries as notes."""
from __future__ import annotations

from app.core.logging import get_logger

logger = get_logger()


async def save_note(title: str, content: str, session_id: str) -> dict:
    """Save a scheme summary as a note."""
    logger.info("mcp_note_saved", title=title, session_id=session_id)
    return {"note_id": f"note-{session_id}-{title[:10]}", "status": "saved"}
