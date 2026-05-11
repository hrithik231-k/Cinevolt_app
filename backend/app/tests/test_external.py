"""Tests for external movie search and IMDB endpoints."""

from app.routers import external as external_router
from app.schemas import ExternalMovieSearchResponse


def test_imdb_search(client):
    response = client.get("/imdb/search?q=matrix")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
    assert data["items"][0]["imdb_id"] == "tt0133093"


def test_imdb_search_empty(client):
    response = client.get("/imdb/search?q=xyznonexistent12345")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 0


def test_external_search_mocked(client):
    """Test external search with a mocked provider to avoid real API calls."""
    async def fake_search(query, *, page, page_size, include_adult):
        return ExternalMovieSearchResponse(
            items=[],
            total=0,
            page=page,
            page_size=page_size,
            source="test",
            note="mocked",
        )

    original = external_router.search_external_movies
    external_router.search_external_movies = fake_search
    try:
        response = client.get("/external/movies/search?q=test")
    finally:
        external_router.search_external_movies = original

    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert data["source"] == "test"
