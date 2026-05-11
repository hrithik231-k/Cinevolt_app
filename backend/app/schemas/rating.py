from pydantic import BaseModel, ConfigDict, Field


class RatingCreate(BaseModel):
    score: float = Field(ge=1, le=10)
    review: str | None = Field(default=None, max_length=4000)


class RatingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    movie_id: int
    score: float
    review: str | None = None
