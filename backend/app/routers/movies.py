from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import Genre, Movie, movie_genres
from ..schemas import GenreRead, MovieListResponse, MovieRead
from ..services.recommendations import similar_movies


router = APIRouter(tags=["movies"])


def _movie_options() -> tuple:
    return (selectinload(Movie.genres),)


def _apply_genre(stmt: Select[tuple[Movie]], genre: str | None) -> Select[tuple[Movie]]:
    if not genre:
        return stmt

    return (
        stmt.join(movie_genres, Movie.id == movie_genres.c.movie_id)
        .join(Genre, Genre.id == movie_genres.c.genre_id)
        .where(Genre.slug == genre)
    )


def _list_movies(
    db: Session,
    *,
    page: int,
    page_size: int,
    genre: str | None = None,
    q: str | None = None,
    sort: str = "popular",
) -> MovieListResponse:
    stmt = select(Movie).options(*_movie_options())
    count_stmt = select(func.count(func.distinct(Movie.id))).select_from(Movie)

    if genre:
        stmt = _apply_genre(stmt, genre)
        count_stmt = (
            count_stmt.join(movie_genres, Movie.id == movie_genres.c.movie_id)
            .join(Genre, Genre.id == movie_genres.c.genre_id)
            .where(Genre.slug == genre)
        )

    if q:
        search = f"%{q.strip()}%"
        predicate = or_(Movie.title.ilike(search), Movie.description.ilike(search), Movie.synopsis.ilike(search))
        stmt = stmt.where(predicate)
        count_stmt = count_stmt.where(predicate)

    if sort == "rating":
        stmt = stmt.order_by(Movie.average_rating.desc(), Movie.rating_count.desc(), Movie.popularity.desc())
    elif sort == "new":
        stmt = stmt.order_by(Movie.release_year.desc(), Movie.popularity.desc())
    else:
        stmt = stmt.order_by(Movie.popularity.desc(), Movie.average_rating.desc())

    offset = (page - 1) * page_size
    movies = db.scalars(stmt.offset(offset).limit(page_size)).unique().all()
    total = db.scalar(count_stmt) or 0
    return MovieListResponse(items=movies, total=total, page=page, page_size=page_size)


@router.get("/genres", response_model=list[GenreRead])
def genres(db: Session = Depends(get_db)) -> list[Genre]:
    return db.scalars(select(Genre).order_by(Genre.name)).all()


@router.get("/movies", response_model=MovieListResponse)
def movies(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=24, ge=1, le=60),
    genre: str | None = None,
    q: str | None = None,
    db: Session = Depends(get_db),
) -> MovieListResponse:
    return _list_movies(db, page=page, page_size=page_size, genre=genre, q=q)


@router.get("/movies/trending", response_model=MovieListResponse)
def trending_movies(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=18, ge=1, le=60),
    db: Session = Depends(get_db),
) -> MovieListResponse:
    return _list_movies(db, page=page, page_size=page_size, sort="popular")


@router.get("/movies/top-rated", response_model=MovieListResponse)
def top_rated_movies(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=18, ge=1, le=60),
    db: Session = Depends(get_db),
) -> MovieListResponse:
    return _list_movies(db, page=page, page_size=page_size, sort="rating")


@router.get("/movies/new-releases", response_model=MovieListResponse)
def new_releases(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=18, ge=1, le=60),
    db: Session = Depends(get_db),
) -> MovieListResponse:
    return _list_movies(db, page=page, page_size=page_size, sort="new")


@router.get("/movies/search", response_model=MovieListResponse)
def search_movies(
    q: str = Query(min_length=1),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=24, ge=1, le=60),
    db: Session = Depends(get_db),
) -> MovieListResponse:
    return _list_movies(db, page=page, page_size=page_size, q=q)


@router.get("/movies/{movie_id}/similar", response_model=list[MovieRead])
def similar(movie_id: int, db: Session = Depends(get_db)) -> list[Movie]:
    movie = db.scalar(select(Movie).options(*_movie_options()).where(Movie.id == movie_id))
    if movie is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found")
    return similar_movies(db, movie)


@router.get("/movies/{movie_id}", response_model=MovieRead)
def movie_detail(movie_id: int, db: Session = Depends(get_db)) -> Movie:
    movie = db.scalar(select(Movie).options(*_movie_options()).where(Movie.id == movie_id))
    if movie is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found")
    return movie
