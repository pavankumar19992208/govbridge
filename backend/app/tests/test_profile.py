"""Tests for profile endpoints."""
from __future__ import annotations

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_get_profile_not_found(client: AsyncClient):
    resp = await client.get("/api/profile?session_id=nonexistent-session")
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is False
    assert "not found" in data["error"].lower()


@pytest.mark.asyncio
async def test_upsert_and_get_profile(client: AsyncClient):
    """Test creating a profile then retrieving it."""
    create_resp = await client.post(
        "/api/profile",
        json={
            "session_id": "test-profile-session",
            "name": "Rajesh Kumar",
            "state": "Bihar",
            "occupation": "farmer",
            "income_bracket": "Below ₹1 Lakh",
            "gender": "male",
            "category": "OBC",
            "languages": ["hi"],
        },
    )
    assert create_resp.status_code == 200
    assert create_resp.json()["success"] is True
    assert create_resp.json()["data"]["state"] == "Bihar"

    get_resp = await client.get("/api/profile?session_id=test-profile-session")
    assert get_resp.status_code == 200
    assert get_resp.json()["data"]["name"] == "Rajesh Kumar"


@pytest.mark.asyncio
async def test_profile_update(client: AsyncClient):
    """Test updating an existing profile."""
    session = "update-session-001"
    await client.post("/api/profile", json={"session_id": session, "state": "UP"})
    resp = await client.post("/api/profile", json={"session_id": session, "state": "Maharashtra"})
    assert resp.status_code == 200
    assert resp.json()["data"]["state"] == "Maharashtra"
