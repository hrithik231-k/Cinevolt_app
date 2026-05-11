"""Tests for rating endpoints."""


def test_rate_movie(authed_client):
    response = authed_client.post(
        "/movies/1/ratings",
        json={"score": 8.5, "review": "Great film!"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == 1
    assert data["average_rating"] > 0


def test_rate_movie_unauthenticated(client):
    response = client.post(
        "/movies/1/ratings",
        json={"score": 7.0},
    )
    assert response.status_code == 401


def test_rate_movie_not_found(authed_client):
    response = authed_client.post(
        "/movies/99999/ratings",
        json={"score": 5.0},
    )
    assert response.status_code == 404


def test_rate_movie_invalid_score(authed_client):
    response = authed_client.post(
        "/movies/1/ratings",
        json={"score": 15.0},
    )
    assert response.status_code == 422


def test_update_existing_rating(authed_client):
    # First rating
    authed_client.post(
        "/movies/2/ratings",
        json={"score": 6.0},
    )
    # Update
    response = authed_client.post(
        "/movies/2/ratings",
        json={"score": 9.0, "review": "Actually amazing"},
    )
    assert response.status_code == 200
