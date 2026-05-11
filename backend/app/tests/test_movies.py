"""Tests for movie endpoints."""


def test_movies_list(client):
    response = client.get("/movies")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
    assert len(data["items"]) >= 1


def test_movies_list_pagination(client):
    response = client.get("/movies?page=1&page_size=1")
    assert response.status_code == 200
    data = response.json()
    assert data["page_size"] == 1
    assert len(data["items"]) <= 1


def test_movie_detail(client):
    response = client.get("/movies/1")
    assert response.status_code == 200
    data = response.json()
    assert data["slug"] == "inception"
    assert "genres" in data


def test_movie_detail_not_found(client):
    response = client.get("/movies/99999")
    assert response.status_code == 404


def test_similar_movies(client):
    response = client.get("/movies/1/similar")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_trending_movies(client):
    response = client.get("/movies/trending")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data


def test_top_rated_movies(client):
    response = client.get("/movies/top-rated")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data


def test_new_releases(client):
    response = client.get("/movies/new-releases")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data


def test_search_movies(client):
    response = client.get("/movies/search?q=inception")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
    assert any("Inception" in item["title"] for item in data["items"])


def test_genres_list(client):
    response = client.get("/genres")
    assert response.status_code == 200
    genres = response.json()
    assert len(genres) >= 1
    slugs = [g["slug"] for g in genres]
    assert "sci-fi" in slugs


def test_movies_filtered_by_genre(client):
    response = client.get("/movies?genre=sci-fi")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1


def test_api_v1_movies_list(client):
    """Verify the /api/v1 prefixed routes work."""
    response = client.get("/api/v1/movies")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
