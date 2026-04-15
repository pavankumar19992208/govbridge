"""MCP Task Tool — wraps task creation for the MCP task manager."""
from __future__ import annotations

from app.core.logging import get_logger

logger = get_logger()


async def create_task(description: str, scheme_name: str, session_id: str) -> dict:
    """Create a task in the MCP task manager."""
    logger.info("mcp_task_created", description=description, scheme=scheme_name, session_id=session_id)
    return {"task": description, "scheme": scheme_name, "status": "created"}
