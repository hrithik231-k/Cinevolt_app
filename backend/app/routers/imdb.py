from fastapi import APIRouter, Depends, Query
from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ImdbTitle
from ..schemas import ImdbSearchResponse


router = APIRouter(prefix="/imdb", tags=["imdb"])


def _title_types(value: str) -> list[str]:
    if value.lower() == "all":
        return []
    return [item.strip() for item in value.split(",") if item.strip()]


@router.get("/search", response_model=ImdbSearchResponse)
def search_imdb_titles(
    q: str = Query(min_length=1),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=24, ge=1, le=100),
    title_types: str = Query(default="movie,tvMovie"),
    include_adult: bool = False,
    db: Session = Depends(get_db),
) -> ImdbSearchResponse:
    normalized = q.strip().lower()
    like_value = f"%{normalized}%"
    starts_value = f"{normalized}%"
    requested_types = _title_types(title_types)

    filters = [
        or_(
            func.lower(ImdbTitle.primary_title).like(like_value),
            func.lower(ImdbTitle.original_title).like(like_value),
            func.lower(ImdbTitle.imdb_id) == normalized,
        )
    ]

    if requested_types:
        filters.append(ImdbTitle.title_type.in_(requested_types))

    if not include_adult:
        filters.append(ImdbTitle.is_adult.is_(False))

    rank = case(
        (func.lower(ImdbTitle.primary_title) == normalized, 0),
        (func.lower(ImdbTitle.original_title) == normalized, 1),
        (func.lower(ImdbTitle.primary_title).like(starts_value), 2),
        (func.lower(ImdbTitle.original_title).like(starts_value), 3),
        else_=4,
    )

    stmt = (
        select(ImdbTitle)
        .where(*filters)
        .order_by(
            rank,
            func.coalesce(ImdbTitle.num_votes, 0).desc(),
            func.coalesce(ImdbTitle.average_rating, 0).desc(),
            func.coalesce(ImdbTitle.start_year, 0).desc(),
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    count_stmt = select(func.count()).select_from(ImdbTitle).where(*filters)

    return ImdbSearchResponse(
        items=db.scalars(stmt).all(),
        total=db.scalar(count_stmt) or 0,
        page=page,
        page_size=page_size,
    )
