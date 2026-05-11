from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
import os

from dotenv import load_dotenv


load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def _csv(value: str) -> tuple[str, ...]:
    return tuple(item.strip() for item in value.split(",") if item.strip())


@dataclass(frozen=True)
class Settings:
    app_name: str = os.getenv("APP_NAME", "Movie Rating API")
    environment: str = os.getenv("ENVIRONMENT", "development")
    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql://movie_user:movie_password@127.0.0.1:5433/movie_db",
    )
    frontend_origin: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")
    cors_origins: tuple[str, ...] = _csv(
        os.getenv("CORS_ORIGINS", os.getenv("FRONTEND_ORIGIN", "http://localhost:3000"))
    )
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    tmdb_api_key: str = os.getenv("TMDB_API_KEY", "")
    tmdb_access_token: str = os.getenv("TMDB_ACCESS_TOKEN", "")
    omdb_api_key: str = os.getenv("OMDB_API_KEY", "")
    secret_key: str = os.getenv("SECRET_KEY", "development-only-secret-key")
    access_token_minutes: int = int(os.getenv("ACCESS_TOKEN_MINUTES", "1440"))


@lru_cache
def get_settings() -> Settings:
    return Settings()
