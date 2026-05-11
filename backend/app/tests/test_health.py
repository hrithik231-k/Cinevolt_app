"""Tests for health endpoints."""


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_healthz(client):
    response = client.get("/healthz")
    # DB may not be reachable from SQLite test setup, but endpoint should respond
    assert response.status_code in (200, 503)
    data = response.json()
    assert "status" in data
    assert "db" in data
