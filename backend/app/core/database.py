"""Robust database engine setup focused on Cloud Run stability."""
import os
from collections.abc import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase
from app.core.config import get_settings

settings = get_settings()

class Base(DeclarativeBase):
    pass

# We use a single global variable to cache the engine
_engine = None
_session_factory = None

def get_engine():
    global _engine
    if _engine is None:
        db_url = str(settings.DATABASE_URL or "sqlite+aiosqlite:///govbridge_fallback.db")

        # Isolation fix for SQLite URLs
        if db_url.startswith("sqlite"):
            if "aiosqlite" not in db_url:
                db_url = db_url.replace("sqlite://", "sqlite+aiosqlite://", 1)  
            # Ensure absolute path in container ONLY on non-Windows
            # For local dev, use relative path if /app/ doesn't exist
            if ":///" in db_url and "////" not in db_url and not os.name == 'nt' and os.path.exists("/app"):
                db_url = db_url.replace(":///", ":////app/", 1)

        _engine = create_async_engine(db_url, echo=False)
    return _engine

def get_session_factory():
    global _session_factory
    if _session_factory is None:
        _session_factory = async_sessionmaker(
            bind=get_engine(),
            class_=AsyncSession,
            expire_on_commit=False,
        )
    return _session_factory

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency - yields an async DB session."""
    factory = get_session_factory()
    async with factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise

async def create_tables() -> None:
    """Create all tables (for dev only � use Alembic in production)."""
    # Import inside to avoid circular dependencies
    from app.models.user_profile import UserProfile # noqa: F401
    from app.models.scheme import SavedScheme # noqa: F401
    from app.models.task import Task # noqa: F401

    engine = get_engine()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

