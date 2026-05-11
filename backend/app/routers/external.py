from fastapi import APIRouter, Query

from ..schemas import ExternalMovieSearchResponse
from ..services.external_movies import search_external_movies


router = APIRouter(prefix="/external", tags=["external"])


@router.get("/movies/search", response_model=ExternalMovieSearchResponse)
async def external_movie_search(
    q: str = Query(min_length=1),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=24, ge=1, le=50),
    include_adult: bool = False,
) -> ExternalMovieSearchResponse:
    return await search_external_movies(q, page=page, page_size=page_size, include_adult=include_adult)
