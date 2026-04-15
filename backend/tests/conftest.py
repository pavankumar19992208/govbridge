"""Shared fixtures for top-level tests/ directory.

Sets environment variables BEFORE importing any application code so that
``lru_cache``-decorated ``get_settings()`` picks them up on first call.
"""
from __future__ import annotations

import os

# ── environment must be set first ──────────────────────────────────────────
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test_main.db"
os.environ["ENVIRONMENT"] = "development"
os.environ["GOOGLE_API_KEY"] = "test-api-key-placeholder"
os.environ["GEMINI_MODEL"] = "gemini-3.1-flash"

# Clear any cached settings so the test values take effect
from app.core.config import get_settings  # noqa: E402

get_settings.cache_clear()

import pytest_asyncio  # noqa: E402
from httpx import ASGITransport, AsyncClient  # noqa: E402
from sqlalchemy.ext.asyncio import (  # noqa: E402
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.database import Base, get_db  # noqa: E402

_TEST_DB = "sqlite+aiosqlite:///./test_main.db"


@pytest_asyncio.fixture(scope="function")
async def db_session():
    """Provide a fresh in-memory-like SQLite session for each test function."""
    import app.models  # noqa: F401 — register ORM models with Base

    engine = create_async_engine(_TEST_DB, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with factory() as session:
        yield session

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest_asyncio.fixture(scope="function")
async def client(db_session: AsyncSession):
    """HTTP test client wired to the FastAPI app with the test DB injected."""
    import main  # noqa: F401 — import creates the FastAPI app instance
    from main import app

    async def _override_db():
        yield db_session

    app.dependency_overrides[get_db] = _override_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac
    app.dependency_overrides.clear()
