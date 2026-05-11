"""Tests for watchlist endpoints."""


def test_add_to_watchlist(authed_client):
    response = authed_client.post("/watchlist/1")
    assert response.status_code == 201
    data = response.json()
    assert data["id"] == 1
    assert data["title"] == "Inception"


def test_add_to_watchlist_idempotent(authed_client):
    """Adding the same movie twice should not error."""
    authed_client.post("/watchlist/1")
    response = authed_client.post("/watchlist/1")
    assert response.status_code == 201


def test_list_watchlist(authed_client):
    authed_client.post("/watchlist/1")
    response = authed_client.get("/watchlist")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1


def test_remove_from_watchlist(authed_client):
    authed_client.post("/watchlist/2")
    response = authed_client.delete("/watchlist/2")
    assert response.status_code == 204


def test_watchlist_requires_auth(client):
    response = client.get("/watchlist")
    assert response.status_code == 401


def test_add_nonexistent_movie_to_watchlist(authed_client):
    response = authed_client.post("/watchlist/99999")
    assert response.status_code == 404
