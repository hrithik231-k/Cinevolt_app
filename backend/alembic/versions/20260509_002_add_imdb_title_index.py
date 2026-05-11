"""Add IMDb title search index

Revision ID: 20260509_002
Revises: 20260509_001
Create Date: 2026-05-09 21:10:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "20260509_002"
down_revision: Union[str, Sequence[str], None] = "20260509_001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "imdb_titles",
        sa.Column("imdb_id", sa.String(length=20), nullable=False),
        sa.Column("title_type", sa.String(length=40), nullable=False),
        sa.Column("primary_title", sa.String(length=1000), nullable=False),
        sa.Column("original_title", sa.String(length=1000), nullable=True),
        sa.Column("is_adult", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("start_year", sa.Integer(), nullable=True),
        sa.Column("end_year", sa.Integer(), nullable=True),
        sa.Column("runtime_minutes", sa.Integer(), nullable=True),
        sa.Column("genres", sa.String(length=255), nullable=True),
        sa.Column("average_rating", sa.Float(), nullable=True),
        sa.Column("num_votes", sa.Integer(), nullable=True),
        sa.Column("imported_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint("imdb_id"),
    )
    op.create_index(op.f("ix_imdb_titles_title_type"), "imdb_titles", ["title_type"], unique=False)
    op.create_index(op.f("ix_imdb_titles_primary_title"), "imdb_titles", ["primary_title"], unique=False)
    op.create_index(op.f("ix_imdb_titles_original_title"), "imdb_titles", ["original_title"], unique=False)
    op.create_index(op.f("ix_imdb_titles_start_year"), "imdb_titles", ["start_year"], unique=False)
    op.create_index(op.f("ix_imdb_titles_genres"), "imdb_titles", ["genres"], unique=False)
    op.create_index(op.f("ix_imdb_titles_num_votes"), "imdb_titles", ["num_votes"], unique=False)

    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
        op.execute(
            "CREATE INDEX IF NOT EXISTS ix_imdb_titles_primary_title_trgm "
            "ON imdb_titles USING gin (primary_title gin_trgm_ops)"
        )
        op.execute(
            "CREATE INDEX IF NOT EXISTS ix_imdb_titles_original_title_trgm "
            "ON imdb_titles USING gin (original_title gin_trgm_ops)"
        )


def downgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("DROP INDEX IF EXISTS ix_imdb_titles_original_title_trgm")
        op.execute("DROP INDEX IF EXISTS ix_imdb_titles_primary_title_trgm")

    op.drop_index(op.f("ix_imdb_titles_num_votes"), table_name="imdb_titles")
    op.drop_index(op.f("ix_imdb_titles_genres"), table_name="imdb_titles")
    op.drop_index(op.f("ix_imdb_titles_start_year"), table_name="imdb_titles")
    op.drop_index(op.f("ix_imdb_titles_original_title"), table_name="imdb_titles")
    op.drop_index(op.f("ix_imdb_titles_primary_title"), table_name="imdb_titles")
    op.drop_index(op.f("ix_imdb_titles_title_type"), table_name="imdb_titles")
    op.drop_table("imdb_titles")
