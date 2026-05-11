from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..models import Movie, movie_genres


def similar_movies(db: Session, movie: Movie, limit: int = 12) -> list[Movie]:
    genre_ids = [genre.id for genre in movie.genres]
    if not genre_ids:
        return (
            db.scalars(
                select(Movie)
                .options(selectinload(Movie.genres))
                .where(Movie.id != movie.id)
                .order_by(Movie.popularity.desc(), Movie.average_rating.desc())
                .limit(limit)
            )
            .unique()
            .all()
        )

    return (
        db.scalars(
            select(Movie)
            .join(movie_genres, Movie.id == movie_genres.c.movie_id)
            .options(selectinload(Movie.genres))
            .where(movie_genres.c.genre_id.in_(genre_ids), Movie.id != movie.id)
            .distinct()
            .order_by(Movie.popularity.desc(), Movie.average_rating.desc())
            .limit(limit)
        )
        .unique()
        .all()
    )
