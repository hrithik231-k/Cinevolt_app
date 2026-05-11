"""Domain models — re-exported for backward compatibility."""

from .genre import Genre, movie_genres
from .imdb import ImdbTitle
from .movie import Movie
from .rating import Rating
from .user import User
from .watchlist import ViewingHistory, WatchlistItem

__all__ = [
    "Base",
    "Genre",
    "ImdbTitle",
    "Movie",
    "Rating",
    "User",
    "ViewingHistory",
    "WatchlistItem",
    "movie_genres",
]
