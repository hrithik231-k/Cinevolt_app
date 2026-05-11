from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..dependencies import get_current_user
from ..models import Movie, Rating, User
from ..schemas import MovieRead, RatingCreate


router = APIRouter(tags=["ratings"])


def _refresh_movie_rating(movie: Movie, db: Session) -> None:
    average, count = db.execute(
        select(func.avg(Rating.score), func.count(Rating.id)).where(Rating.movie_id == movie.id)
    ).one()
    movie.average_rating = float(average or 0)
    movie.rating_count = int(count or 0)


@router.post("/movies/{movie_id}/ratings", response_model=MovieRead)
def rate_movie(
    movie_id: int,
    payload: RatingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Movie:
    movie = db.get(Movie, movie_id)
    if movie is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found")

    rating = db.scalar(
        select(Rating).where(Rating.movie_id == movie_id, Rating.user_id == current_user.id)
    )
    if rating is None:
        rating = Rating(movie_id=movie_id, user_id=current_user.id, score=payload.score, review=payload.review)
        db.add(rating)
    else:
        rating.score = payload.score
        rating.review = payload.review

    db.flush()
    _refresh_movie_rating(movie, db)
    db.commit()

    return db.scalar(select(Movie).options(selectinload(Movie.genres)).where(Movie.id == movie_id))
