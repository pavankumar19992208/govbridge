"""Pydantic schemas for scheme search and results."""
from __future__ import annotations

import uuid
from datetime import date
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ProfileContext(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    state: str | None = None
    occupation: str | None = None
    income_bracket: str | None = None
    gender: str | None = None
    category: str | None = None


class SchemeSearchRequest(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    query: Annotated[str, Field(min_length=2, max_length=500)]
    language: Literal["en", "hi"] = "en"
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    profile: ProfileContext | None = None
    image_url: str | None = None
    exclude_ids: list[str] = Field(default_factory=list)


class SchemeResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    name_hi: str | None = None
    ministry: str
    category: str
    benefit_summary: str
    benefit_summary_hi: str | None = None
    eligibility_summary: str
    eligibility_summary_hi: str | None = None
    confidence_score: float = Field(ge=0.0, le=1.0, default=0.5)
    deadline: date | None = None
    days_to_deadline: int | None = None
    official_url: str | None = None
    benefit_amount: str | None = None
    documents_required: list[str] = Field(default_factory=list)
    how_to_apply: list[str] = Field(default_factory=list)
    image_url: str | None = None
    total_beneficiaries: str | None = None
    application_mode: str | None = None

    @field_validator("confidence_score")
    @classmethod
    def clamp_confidence(cls, v: float) -> float:
        return max(0.0, min(1.0, v))


class SchemeSearchResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    schemes: list[SchemeResult]
    query_understood: str
    total_found: int
    search_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    language_used: str = "en"


class SaveSchemeRequest(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    session_id: str
    scheme_id: str
    scheme_data: SchemeResult
