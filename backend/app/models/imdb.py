from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base


class ImdbTitle(Base):
    __tablename__ = "imdb_titles"

    imdb_id: Mapped[str] = mapped_column(String(20), primary_key=True)
    title_type: Mapped[str] = mapped_column(String(40), index=True, nullable=False)
    primary_title: Mapped[str] = mapped_column(String(1000), index=True, nullable=False)
    original_title: Mapped[str | None] = mapped_column(String(1000), index=True)
    is_adult: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    start_year: Mapped[int | None] = mapped_column(Integer, index=True)
    end_year: Mapped[int | None] = mapped_column(Integer)
    runtime_minutes: Mapped[int | None] = mapped_column(Integer)
    genres: Mapped[str | None] = mapped_column(String(255), index=True)
    average_rating: Mapped[float | None] = mapped_column(Float)
    num_votes: Mapped[int | None] = mapped_column(Integer, index=True)
    imported_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
