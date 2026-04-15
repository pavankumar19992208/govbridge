"""Tests for scheme search and save endpoints."""
from __future__ import annotations

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health(client: AsyncClient):
    resp = await client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_search_schemes_mocked(client: AsyncClient, mocker):
    """Test POST /api/schemes/search with mocked orchestrator."""
    from app.schemas.scheme import SchemeResult, SchemeSearchResponse

    mock_response = SchemeSearchResponse(
        schemes=[
            SchemeResult(
                id="pm-kisan",
                name="PM-KISAN",
                ministry="Ministry of Agriculture",
                category="agriculture",
                benefit_summary="₹6000 per year for farmers",
                eligibility_summary="Small and marginal farmers",
                confidence_score=0.9,
                documents_required=["Aadhaar", "Land records"],
                how_to_apply=["Visit PM-KISAN portal", "Register with Aadhaar"],
            )
        ],
        query_understood="farmer schemes",
        total_found=1,
        search_id="test-search-001",
        language_used="en",
    )

    mocker.patch("app.agents.orchestrator.run", return_value=mock_response)

    resp = await client.post(
        "/api/schemes/search",
        json={"query": "farmer schemes in Andhra Pradesh", "session_id": "test-session-01"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is True
    assert len(data["data"]["schemes"]) == 1
    assert data["data"]["schemes"][0]["name"] == "PM-KISAN"


@pytest.mark.asyncio
async def test_save_scheme(client: AsyncClient):
    """Test saving a scheme."""
    resp = await client.post(
        "/api/schemes/save",
        json={
            "session_id": "test-session-02",
            "scheme_id": "pm-kisan",
            "scheme_data": {
                "id": "pm-kisan",
                "name": "PM-KISAN",
                "ministry": "Ministry of Agriculture",
                "category": "agriculture",
                "benefit_summary": "₹6000 per year",
                "eligibility_summary": "Small farmers",
                "confidence_score": 0.9,
                "documents_required": [],
                "how_to_apply": [],
            },
        },
    )
    assert resp.status_code == 200
    assert resp.json()["data"]["saved"] is True


@pytest.mark.asyncio
async def test_get_saved_schemes(client: AsyncClient):
    """Test getting saved schemes — empty for new session."""
    resp = await client.get("/api/schemes/saved?session_id=new-session-999")
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is True
    assert data["data"] == []
