"""Task API routes."""
from __future__ import annotations

import uuid as _uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.logging import get_logger
from app.models.task import Task
from app.schemas.common import APIResponse
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate

router = APIRouter(prefix="/tasks", tags=["tasks"])
logger = get_logger()


@router.get("")
async def get_tasks(
    session_id: str = Query(...),
    completed: bool | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Get all tasks for a session."""
    try:
        q = select(Task).where(Task.session_id == session_id)
        if completed is not None:
            q = q.where(Task.completed == completed)
        q = q.order_by(Task.created_at.desc())
        result = await db.execute(q)
        tasks = result.scalars().all()
        return APIResponse.ok([_to_read(t).model_dump(mode="json") for t in tasks]).model_dump(mode="json")
    except Exception as exc:
        logger.error("get_tasks_error", error=str(exc))
        return APIResponse.fail("Failed to retrieve tasks.").model_dump(mode="json")


@router.post("")
async def create_task(body: TaskCreate, db: AsyncSession = Depends(get_db)) -> Any:
    """Create a new task."""
    try:
        task = Task(
            id=str(_uuid.uuid4()),
            session_id=body.session_id,
            scheme_id=body.scheme_id,
            scheme_name=body.scheme_name,
            description=body.description,
            due_date=body.due_date,
            completed=body.is_completed,
        )
        db.add(task)
        await db.flush()
        await db.refresh(task)
        return APIResponse.ok(_to_read(task).model_dump(mode="json")).model_dump(mode="json")
    except Exception as exc:
        logger.error("create_task_error", error=str(exc))
        return APIResponse.fail("Failed to create task.").model_dump(mode="json")


@router.patch("/{task_id}")
async def update_task(task_id: str, body: TaskUpdate, db: AsyncSession = Depends(get_db)) -> Any:
    """Update a task by ID."""
    try:
        result = await db.execute(select(Task).where(Task.id == task_id))
        task = result.scalars().first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if body.completed is not None:
            task.completed = body.completed
        if body.description is not None:
            task.description = body.description
        if body.due_date is not None:
            task.due_date = body.due_date
        await db.flush()
        await db.refresh(task)
        return APIResponse.ok(_to_read(task).model_dump(mode="json")).model_dump(mode="json")
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("update_task_error", error=str(exc))
        return APIResponse.fail("Failed to update task.").model_dump(mode="json")


@router.delete("/{task_id}")
async def delete_task(task_id: str, db: AsyncSession = Depends(get_db)) -> Any:
    """Delete a task by ID."""
    try:
        result = await db.execute(select(Task).where(Task.id == task_id))
        task = result.scalars().first()
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        await db.delete(task)
        return APIResponse.ok({"deleted": True}).model_dump(mode="json")
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("delete_task_error", error=str(exc))
        return APIResponse.fail("Failed to delete task.").model_dump(mode="json")


def _to_read(task: Task) -> TaskRead:
    return TaskRead(
        id=str(task.id),
        session_id=task.session_id,
        scheme_id=task.scheme_id,
        scheme_name=task.scheme_name,
        description=task.description,
        due_date=task.due_date,
        is_completed=task.completed,
        created_at=task.created_at,
    )
