"""SQLAlchemy ORM model for SavedScheme."""
from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.types import JSON

from app.core.database import Base


class SavedScheme(Base):
    __tablename__ = "saved_schemes"

    id: Mapped[uuid.UUID] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    session_id: Mapped[str] = mapped_column(String(128), index=True, nullable=False)
    scheme_id: Mapped[str] = mapped_column(String(128), nullable=False)
    scheme_name: Mapped[str] = mapped_column(String(512), nullable=False)
    scheme_data: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    saved_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
