"""Pydantic schemas — re-exported for backward compatibility."""

from .external import ExternalMovieRead, ExternalMovieSearchResponse
from .genre import GenreRead
from .health import HealthResponse
from .imdb import ImdbSearchResponse, ImdbTitleRead
from .movie import MovieBase, MovieCreate, MovieListResponse, MovieRead
from .rating import RatingCreate, RatingRead
from .user import (
    ChangePassword,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserRead,
)

__all__ = [
    "ChangePassword",
    "ExternalMovieRead",
    "ExternalMovieSearchResponse",
    "GenreRead",
    "HealthResponse",
    "ImdbSearchResponse",
    "ImdbTitleRead",
    "MovieBase",
    "MovieCreate",
    "MovieListResponse",
    "MovieRead",
    "RatingCreate",
    "RatingRead",
    "TokenResponse",
    "UserCreate",
    "UserLogin",
    "UserRead",
]
