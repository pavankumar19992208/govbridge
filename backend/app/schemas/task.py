"""Pydantic schemas for tasks."""
from __future__ import annotations

import uuid
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class TaskCreate(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    session_id: str
    scheme_id: str | None = None
    scheme_name: str | None = None
    description: str = Field(min_length=1, max_length=1024)
    due_date: date | None = None
    is_completed: bool = False


class TaskUpdate(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    completed: bool | None = None
    description: str | None = None
    due_date: date | None = None


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    session_id: str
    scheme_id: str | None
    scheme_name: str | None
    description: str
    due_date: date | None
    is_completed: bool
    created_at: datetime
