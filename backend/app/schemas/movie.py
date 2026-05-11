from pydantic import BaseModel, ConfigDict, Field

from .genre import GenreRead


class MovieBase(BaseModel):
    title: str
    slug: str
    description: str | None = None
    synopsis: str | None = None
    poster_url: str | None = None
    backdrop_url: str | None = None
    trailer_url: str | None = None
    release_year: int | None = None
    runtime_minutes: int | None = None
    maturity_rating: str | None = None
    language: str | None = "English"
    average_rating: float = 0.0
    rating_count: int = 0
    popularity: float = 0.0
    featured: bool = False


class MovieCreate(MovieBase):
    genre_slugs: list[str] = Field(default_factory=list)


class MovieRead(MovieBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    genres: list[GenreRead] = Field(default_factory=list)


class MovieListResponse(BaseModel):
    items: list[MovieRead]
    total: int
    page: int
    page_size: int
