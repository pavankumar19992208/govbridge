# ruff: noqa: E402
"""Shared test fixtures."""
from __future__ import annotations

import os

# Must set env vars BEFORE any app imports
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test_govbridge.db"
os.environ["ENVIRONMENT"] = "development"
os.environ["GOOGLE_API_KEY"] = "test-key-placeholder"

# Clear lru_cache to ensure settings re-reads env vars
from app.core.config import get_settings
get_settings.cache_clear()

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.database import Base, get_db

TEST_DB_URL = "sqlite+aiosqlite:///./test_govbridge.db"


@pytest_asyncio.fixture(scope="function")
async def engine_and_session():
    """Create fresh tables + session for each test."""
    import app.models  # noqa: F401 - ensure models are registered
    _engine = create_async_engine(TEST_DB_URL, echo=False)
    async with _engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    factory = async_sessionmaker(_engine, class_=AsyncSession, expire_on_commit=False)
    async with factory() as session:
        yield _engine, session

    async with _engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await _engine.dispose()


@pytest_asyncio.fixture(scope="function")
async def db_session(engine_and_session):
    _engine, session = engine_and_session
    yield session


@pytest_asyncio.fixture(scope="function")
async def client(db_session: AsyncSession):
    """HTTP test client with DB overridden to use test SQLite session."""
    import main  # noqa: F401 - ensures app is created with test settings
    from main import app

    async def _override_db():
        yield db_session

    app.dependency_overrides[get_db] = _override_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()
