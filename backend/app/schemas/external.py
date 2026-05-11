from pydantic import BaseModel, Field


class ExternalMovieRead(BaseModel):
    provider: str
    provider_id: str
    imdb_id: str | None = None
    title: str
    original_title: str | None = None
    overview: str | None = None
    release_year: int | None = None
    runtime_minutes: int | None = None
    poster_url: str | None = None
    backdrop_url: str | None = None
    rating: float | None = None
    vote_count: int | None = None
    genres: list[str] = Field(default_factory=list)
    cast_summary: str | None = None
    detail_url: str | None = None


class ExternalMovieSearchResponse(BaseModel):
    items: list[ExternalMovieRead]
    total: int
    page: int
    page_size: int
    source: str
    note: str | None = None
