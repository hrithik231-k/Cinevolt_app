from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..dependencies import get_current_user
from ..models import Movie, User, WatchlistItem
from ..schemas import MovieListResponse, MovieRead


router = APIRouter(prefix="/watchlist", tags=["watchlist"])


@router.get("", response_model=MovieListResponse)
def watchlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> MovieListResponse:
    movies = db.scalars(
        select(Movie)
        .join(WatchlistItem, WatchlistItem.movie_id == Movie.id)
        .options(selectinload(Movie.genres))
        .where(WatchlistItem.user_id == current_user.id)
        .order_by(WatchlistItem.created_at.desc())
    ).unique().all()
    return MovieListResponse(items=movies, total=len(movies), page=1, page_size=len(movies))


@router.post("/{movie_id}", response_model=MovieRead, status_code=status.HTTP_201_CREATED)
def add_to_watchlist(
    movie_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Movie:
    movie = db.scalar(select(Movie).options(selectinload(Movie.genres)).where(Movie.id == movie_id))
    if movie is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found")

    existing = db.scalar(
        select(WatchlistItem).where(WatchlistItem.user_id == current_user.id, WatchlistItem.movie_id == movie_id)
    )
    if existing is None:
        db.add(WatchlistItem(user_id=current_user.id, movie_id=movie_id))
        db.commit()

    return movie


@router.delete("/{movie_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_watchlist(
    movie_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    item = db.scalar(
        select(WatchlistItem).where(WatchlistItem.user_id == current_user.id, WatchlistItem.movie_id == movie_id)
    )
    if item is not None:
        db.delete(item)
        db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
