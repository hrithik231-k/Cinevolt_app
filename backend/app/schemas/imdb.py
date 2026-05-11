from pydantic import BaseModel, ConfigDict, Field


class ImdbTitleRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    imdb_id: str
    title_type: str
    primary_title: str
    original_title: str | None = None
    is_adult: bool
    start_year: int | None = None
    end_year: int | None = None
    runtime_minutes: int | None = None
    genres: str | None = None
    average_rating: float | None = None
    num_votes: int | None = None


class ImdbSearchResponse(BaseModel):
    items: list[ImdbTitleRead]
    total: int
    page: int
    page_size: int
    source: str = "IMDb non-commercial datasets"
