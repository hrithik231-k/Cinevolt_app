"""Pydantic schemas — re-exported for backward compatibility."""

from .external import ExternalMovieRead, ExternalMovieSearchResponse
from .genre import GenreRead
from .health import HealthResponse
from .imdb import ImdbSearchResponse, ImdbTitleRead
from .movie import MovieBase, MovieCreate, MovieListResponse, MovieRead
from .rating import RatingCreate, RatingRead
from .user import (
    ChangePassword,
    ChangeUsername,
    ForgotPassword,
    ResetPassword,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserRead,
)

__all__ = [
    "ChangePassword",
    "ChangeUsername",
    "ExternalMovieRead",
    "ExternalMovieSearchResponse",
    "ForgotPassword",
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
    "ResetPassword",
    "TokenResponse",
    "UserCreate",
    "UserLogin",
    "UserRead",
]
