"""Expand movie catalog and user activity tables

Revision ID: 20260509_001
Revises: 0fccc60b5836
Create Date: 2026-05-09 18:50:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "20260509_001"
down_revision: Union[str, Sequence[str], None] = "0fccc60b5836"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True))

    op.add_column("movies", sa.Column("slug", sa.String(length=255), nullable=True))
    op.add_column("movies", sa.Column("synopsis", sa.Text(), nullable=True))
    op.add_column("movies", sa.Column("poster_url", sa.String(length=500), nullable=True))
    op.add_column("movies", sa.Column("backdrop_url", sa.String(length=500), nullable=True))
    op.add_column("movies", sa.Column("trailer_url", sa.String(length=500), nullable=True))
    op.add_column("movies", sa.Column("release_year", sa.Integer(), nullable=True))
    op.add_column("movies", sa.Column("runtime_minutes", sa.Integer(), nullable=True))
    op.add_column("movies", sa.Column("maturity_rating", sa.String(length=20), nullable=True))
    op.add_column("movies", sa.Column("language", sa.String(length=80), nullable=True))
    op.add_column("movies", sa.Column("rating_count", sa.Integer(), server_default="0", nullable=False))
    op.add_column("movies", sa.Column("popularity", sa.Float(), server_default="0", nullable=False))
    op.add_column("movies", sa.Column("featured", sa.Boolean(), server_default=sa.false(), nullable=False))
    op.add_column("movies", sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True))

    op.execute(
        """
        UPDATE movies
        SET slug = lower(regexp_replace(trim(title), '[^a-zA-Z0-9]+', '-', 'g'))
        WHERE slug IS NULL
        """
    )
    op.execute("UPDATE movies SET average_rating = 0 WHERE average_rating IS NULL")
    op.alter_column("movies", "slug", nullable=False)
    op.alter_column("movies", "average_rating", server_default="0", nullable=False)
    op.create_unique_constraint("uq_movies_slug", "movies", ["slug"])
    op.create_index(op.f("ix_movies_slug"), "movies", ["slug"], unique=False)

    op.create_table(
        "genres",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=80), nullable=False),
        sa.Column("slug", sa.String(length=80), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index(op.f("ix_genres_id"), "genres", ["id"], unique=False)
    op.create_index(op.f("ix_genres_slug"), "genres", ["slug"], unique=False)

    op.create_table(
        "movie_genres",
        sa.Column("movie_id", sa.Integer(), nullable=False),
        sa.Column("genre_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["genre_id"], ["genres.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["movie_id"], ["movies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("movie_id", "genre_id"),
    )

    op.create_table(
        "ratings",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("movie_id", sa.Integer(), nullable=False),
        sa.Column("score", sa.Float(), nullable=False),
        sa.Column("review", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(["movie_id"], ["movies.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "movie_id", name="uq_rating_user_movie"),
    )

    op.create_table(
        "watchlist_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("movie_id", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(["movie_id"], ["movies.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "movie_id", name="uq_watchlist_user_movie"),
    )

    op.create_table(
        "viewing_history",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("movie_id", sa.Integer(), nullable=False),
        sa.Column("progress_seconds", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("completed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("last_watched_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.ForeignKeyConstraint(["movie_id"], ["movies.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "movie_id", name="uq_history_user_movie"),
    )


def downgrade() -> None:
    op.drop_table("viewing_history")
    op.drop_table("watchlist_items")
    op.drop_table("ratings")
    op.drop_table("movie_genres")
    op.drop_index(op.f("ix_genres_slug"), table_name="genres")
    op.drop_index(op.f("ix_genres_id"), table_name="genres")
    op.drop_table("genres")
    op.drop_index(op.f("ix_movies_slug"), table_name="movies")
    op.drop_constraint("uq_movies_slug", "movies", type_="unique")
    op.alter_column("movies", "average_rating", nullable=True, server_default=None)
    op.drop_column("movies", "created_at")
    op.drop_column("movies", "featured")
    op.drop_column("movies", "popularity")
    op.drop_column("movies", "rating_count")
    op.drop_column("movies", "language")
    op.drop_column("movies", "maturity_rating")
    op.drop_column("movies", "runtime_minutes")
    op.drop_column("movies", "release_year")
    op.drop_column("movies", "trailer_url")
    op.drop_column("movies", "backdrop_url")
    op.drop_column("movies", "poster_url")
    op.drop_column("movies", "synopsis")
    op.drop_column("movies", "slug")
    op.drop_column("users", "created_at")
