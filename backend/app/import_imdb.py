from __future__ import annotations

import argparse
import csv
import gzip
from pathlib import Path
from urllib.request import urlretrieve

from sqlalchemy import delete
from sqlalchemy.orm import Session

from .database import SessionLocal
from .models import ImdbTitle


DATASET_BASE_URL = "https://datasets.imdbws.com"
BASICS_FILE = "title.basics.tsv.gz"
RATINGS_FILE = "title.ratings.tsv.gz"
DEFAULT_TITLE_TYPES = ("movie", "tvMovie")


def missing_to_none(value: str) -> str | None:
    return None if value == r"\N" else value


def parse_int(value: str) -> int | None:
    value = missing_to_none(value)
    return int(value) if value else None


def parse_float(value: str) -> float | None:
    value = missing_to_none(value)
    return float(value) if value else None


def ensure_dataset(cache_dir: Path, filename: str, refresh: bool) -> Path:
    cache_dir.mkdir(parents=True, exist_ok=True)
    destination = cache_dir / filename
    if refresh or not destination.exists():
        url = f"{DATASET_BASE_URL}/{filename}"
        print(f"Downloading {url} -> {destination}")
        urlretrieve(url, destination)
    return destination


def load_ratings(path: Path) -> dict[str, tuple[float | None, int | None]]:
    ratings: dict[str, tuple[float | None, int | None]] = {}
    with gzip.open(path, "rt", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle, delimiter="\t")
        for row in reader:
            ratings[row["tconst"]] = (parse_float(row["averageRating"]), parse_int(row["numVotes"]))
    return ratings


def row_to_mapping(row: dict[str, str], ratings: dict[str, tuple[float | None, int | None]]) -> dict[str, object]:
    average_rating, num_votes = ratings.get(row["tconst"], (None, None))
    return {
        "imdb_id": row["tconst"],
        "title_type": row["titleType"],
        "primary_title": row["primaryTitle"],
        "original_title": missing_to_none(row["originalTitle"]),
        "is_adult": row["isAdult"] == "1",
        "start_year": parse_int(row["startYear"]),
        "end_year": parse_int(row["endYear"]),
        "runtime_minutes": parse_int(row["runtimeMinutes"]),
        "genres": missing_to_none(row["genres"]),
        "average_rating": average_rating,
        "num_votes": num_votes,
    }


def flush_batch(db: Session, rows: list[dict[str, object]]) -> int:
    if not rows:
        return 0
    db.bulk_insert_mappings(ImdbTitle, rows)
    db.commit()
    inserted = len(rows)
    rows.clear()
    return inserted


def import_imdb_titles(
    *,
    cache_dir: Path,
    title_types: set[str],
    include_adult: bool,
    batch_size: int,
    limit: int | None,
    refresh: bool,
    replace: bool,
) -> int:
    basics_path = ensure_dataset(cache_dir, BASICS_FILE, refresh)
    ratings_path = ensure_dataset(cache_dir, RATINGS_FILE, refresh)
    ratings = load_ratings(ratings_path)

    db = SessionLocal()
    imported = 0
    batch: list[dict[str, object]] = []
    try:
        if replace:
            print("Clearing existing IMDb title index...")
            db.execute(delete(ImdbTitle))
            db.commit()

        with gzip.open(basics_path, "rt", encoding="utf-8", newline="") as handle:
            reader = csv.DictReader(handle, delimiter="\t")
            for row in reader:
                if title_types and row["titleType"] not in title_types:
                    continue
                if not include_adult and row["isAdult"] == "1":
                    continue

                batch.append(row_to_mapping(row, ratings))
                if len(batch) >= batch_size:
                    imported += flush_batch(db, batch)
                    print(f"Imported {imported:,} IMDb titles...")

                if limit is not None and imported + len(batch) >= limit:
                    break

        imported += flush_batch(db, batch)
        print(f"IMDb import complete. Imported {imported:,} titles.")
        return imported
    finally:
        db.close()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Import IMDb non-commercial datasets into the local search index.")
    parser.add_argument("--cache-dir", default="data/imdb", help="Folder for downloaded IMDb dataset files.")
    parser.add_argument("--title-types", default=",".join(DEFAULT_TITLE_TYPES), help="Comma-separated title types to import, or 'all'.")
    parser.add_argument("--include-adult", action="store_true", help="Include adult titles. Default is false.")
    parser.add_argument("--batch-size", type=int, default=5000)
    parser.add_argument("--limit", type=int, default=None, help="Optional import limit for smoke tests.")
    parser.add_argument("--refresh", action="store_true", help="Re-download dataset files even if cached.")
    parser.add_argument("--no-replace", action="store_true", help="Append instead of clearing existing IMDb titles first.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    title_types = set() if args.title_types == "all" else {item.strip() for item in args.title_types.split(",") if item.strip()}
    import_imdb_titles(
        cache_dir=Path(args.cache_dir),
        title_types=title_types,
        include_adult=args.include_adult,
        batch_size=args.batch_size,
        limit=args.limit,
        refresh=args.refresh,
        replace=not args.no_replace,
    )


if __name__ == "__main__":
    main()
