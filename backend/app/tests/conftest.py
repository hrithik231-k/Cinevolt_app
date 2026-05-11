"""Shared test fixtures for the Movie App backend test suite."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import Genre, Movie, ImdbTitle


engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    """Create all tables once for the entire test session."""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="session")
def db_session() -> Session:
    """Provide a database session for test data setup."""
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session", autouse=True)
def seed_test_data(setup_database, db_session):
    """Seed baseline test data used across the test suite."""
    if db_session.query(Movie).count() == 0:
        sci_fi = Genre(name="Sci-Fi", slug="sci-fi")
        action = Genre(name="Action", slug="action")
        drama = Genre(name="Drama", slug="drama")

        db_session.add_all([sci_fi, action, drama])
        db_session.flush()

        movie1 = Movie(
            title="Inception",
            slug="inception",
            description="A dream heist thriller.",
            synopsis="A team enters dreams to plant an idea.",
            release_year=2010,
            runtime_minutes=148,
            maturity_rating="PG-13",
            average_rating=8.8,
            rating_count=10,
            popularity=99,
            featured=True,
            genres=[sci_fi, action],
        )
        movie2 = Movie(
            title="The Dark Knight",
            slug="the-dark-knight",
            description="Batman faces the Joker.",
            synopsis="When the menace known as the Joker wreaks havoc on Gotham City.",
            release_year=2008,
            runtime_minutes=152,
            maturity_rating="PG-13",
            average_rating=9.0,
            rating_count=25,
            popularity=95,
            featured=False,
            genres=[action, drama],
        )
        db_session.add_all([movie1, movie2])

        db_session.add(
            ImdbTitle(
                imdb_id="tt0133093",
                title_type="movie",
                primary_title="The Matrix",
                original_title="The Matrix",
                is_adult=False,
                start_year=1999,
                runtime_minutes=136,
                genres="Action,Sci-Fi",
                average_rating=8.7,
                num_votes=2100000,
            )
        )
        db_session.commit()


@pytest.fixture()
def client() -> TestClient:
    """Provide a fresh test HTTP client (no leftover cookies)."""
    return TestClient(app)


@pytest.fixture()
def authed_client() -> TestClient:
    """Provide a test client with an authenticated session (bearer token)."""
    c = TestClient(app)
    response = c.post(
        "/auth/register",
        json={
            "username": "FixtureAuthUser",
            "email": "fixtureauth@example.com",
            "password": "FixturePass123",
            "remember_device": True,
        },
    )
    # If user already exists, login instead
    if response.status_code == 409:
        response = c.post(
            "/auth/login",
            json={
                "username_or_email": "fixtureauth@example.com",
                "password": "FixturePass123",
            },
        )
    token = response.json()["access_token"]
    c.headers.update({"Authorization": f"Bearer {token}"})
    return c
