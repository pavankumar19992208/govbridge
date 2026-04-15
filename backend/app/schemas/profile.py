"""Pydantic schemas for user profile."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ProfileCreate(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str | None = None
    state: str | None = None
    occupation: str | None = None
    income_bracket: str | None = None
    gender: str | None = None
    category: str | None = None
    languages: list[str] = Field(default_factory=list)
    age: int | None = None


class ProfileRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    session_id: str
    name: str | None
    state: str | None
    occupation: str | None
    income_bracket: str | None
    gender: str | None
    category: str | None
    languages: list[str]
    created_at: datetime
    updated_at: datetime
