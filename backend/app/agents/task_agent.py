"""Task Agent — detects application intent and creates tasks."""
from __future__ import annotations

import uuid
from datetime import datetime

from app.core.logging import get_logger
from app.schemas.scheme import SchemeResult
from app.schemas.task import TaskRead

logger = get_logger()

_INTENT_KEYWORDS = [
    "apply", "appl", "register", "enroll", "submit", "start", "how to get",
    "kaise apply", "aavedan", "avedan", "panji", "dakhal",
]


def _has_intent(query: str) -> bool:
    q = query.lower()
    return any(kw in q for kw in _INTENT_KEYWORDS)


async def run(
    query: str,
    schemes: list[SchemeResult],
    session_id: str,
) -> list[TaskRead]:
    """Create tasks if user expressed application intent."""
    if not _has_intent(query) or not schemes:
        return []

    tasks = []
    # Create task for top 1-2 schemes
    for scheme in schemes[:2]:
        task = TaskRead(
            id=uuid.uuid4(),
            session_id=session_id,
            scheme_id=scheme.id,
            scheme_name=scheme.name,
            description=f"Apply for {scheme.name}",
            due_date=scheme.deadline,
            is_completed=False,
            created_at=datetime.utcnow(),
        )
        tasks.append(task)
        logger.info("task_created", scheme_id=scheme.id, session_id=session_id)

    return tasks
