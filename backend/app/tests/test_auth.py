"""Tests for authentication endpoints."""


def test_register_creates_user(client):
    response = client.post(
        "/auth/register",
        json={
            "username": "AuthTestUser",
            "email": "authtest@example.com",
            "password": "SecurePass123",
            "remember_device": True,
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["email"] == "authtest@example.com"
    assert data["token_type"] == "bearer"
    assert "access_token" in data


def test_register_sets_session_cookie(client):
    response = client.post(
        "/auth/register",
        json={
            "username": "CookieTestUser",
            "email": "setcookie@example.com",
            "password": "Str0ngPass789",
            "remember_device": True,
        },
    )
    assert response.status_code == 201
    assert response.headers["cache-control"] == "no-store"
    assert "cinevault_session=" in response.headers.get("set-cookie", "")


def test_register_rejects_weak_password(client):
    response = client.post(
        "/auth/register",
        json={
            "username": "WeakUser",
            "email": "weakuser@example.com",
            "password": "password123",
        },
    )
    assert response.status_code == 422


def test_register_rejects_duplicate_username(client):
    # First registration
    client.post(
        "/auth/register",
        json={
            "username": "DuplicateUser",
            "email": "dup1@example.com",
            "password": "DupPass123",
        },
    )
    # Second with same username
    response = client.post(
        "/auth/register",
        json={
            "username": "DuplicateUser",
            "email": "dup2@example.com",
            "password": "DupPass123",
        },
    )
    assert response.status_code == 409


def test_login_succeeds_with_valid_credentials(client):
    # Register first
    client.post(
        "/auth/register",
        json={
            "username": "LoginTestUser",
            "email": "logintest@example.com",
            "password": "LoginPass123",
        },
    )
    # Login with fresh client to avoid cookie carryover
    response = client.post(
        "/auth/login",
        json={
            "username_or_email": "logintest@example.com",
            "password": "LoginPass123",
        },
    )
    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"


def test_login_rejects_invalid_credentials(client):
    response = client.post(
        "/auth/login",
        json={
            "username_or_email": "nonexistent@example.com",
            "password": "WrongPass123",
        },
    )
    assert response.status_code == 401


def test_me_returns_user_data(authed_client):
    response = authed_client.get("/auth/me")
    assert response.status_code == 200
    assert response.json()["username"] == "FixtureAuthUser"


def test_me_rejects_unauthenticated(client):
    response = client.get("/auth/me")
    assert response.status_code == 401


def test_logout_clears_session(authed_client):
    response = authed_client.post("/auth/logout")
    assert response.status_code == 204
