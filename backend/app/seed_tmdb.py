"""Populate the database with real movie data from TMDB.

Usage:
    python -m app.seed_tmdb

Fetches popular, top-rated, and now-playing movies from TMDB,
retrieves full details (runtime, certifications, etc.), creates
genres, and inserts everything into the local database.
"""

from __future__ import annotations

import re
import time

import httpx

from sqlalchemy import select

from .config import get_settings
from .database import Base, SessionLocal, engine
from .models import Genre, Movie, User
from .security import hash_password


TMDB_BASE = "https://api.themoviedb.org/3"
IMAGE_BASE = "https://image.tmdb.org/t/p"

# TMDB genre-id → slug mapping (official TMDB genre IDs)
TMDB_GENRE_SLUGS: dict[int, str] = {
    28: "action",
    12: "adventure",
    16: "animation",
    35: "comedy",
    80: "crime",
    99: "documentary",
    18: "drama",
    10751: "family",
    14: "fantasy",
    36: "history",
    27: "horror",
    10402: "music",
    9648: "mystery",
    10749: "romance",
    878: "sci-fi",
    10770: "tv-movie",
    53: "thriller",
    10752: "war",
    37: "western",
}


def _slugify(text: str) -> str:
    """Convert a movie title to a URL-friendly slug."""
    slug = text.lower().strip()
    slug = re.sub(r"[^\w\s-]", "", slug)
    slug = re.sub(r"[\s_]+", "-", slug)
    slug = re.sub(r"-{2,}", "-", slug)
    return slug.strip("-")


def _make_unique_slug(title: str, tmdb_id: int, existing_slugs: set[str]) -> str:
    """Generate a unique slug, appending the TMDB ID if needed."""
    base = _slugify(title)
    if not base:
        base = f"movie-{tmdb_id}"
    slug = base
    if slug in existing_slugs:
        slug = f"{base}-{tmdb_id}"
    existing_slugs.add(slug)
    return slug


def _year(date_str: str | None) -> int | None:
    if not date_str:
        return None
    try:
        return int(date_str[:4])
    except (ValueError, IndexError):
        return None


def _get_certification(release_dates: dict) -> str | None:
    """Extract US certification from TMDB release_dates response."""
    for entry in release_dates.get("results", []):
        if entry.get("iso_3166_1") == "US":
            for rd in entry.get("release_dates", []):
                cert = rd.get("certification")
                if cert:
                    return cert
    return None


class TmdbClient:
    """Thin wrapper around the TMDB API v3 using a Read Access Token."""

    def __init__(self, access_token: str):
        self.headers = {
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/json",
        }
        self.client = httpx.Client(timeout=20, headers=self.headers)

    def close(self):
        self.client.close()

    def _get(self, path: str, params: dict | None = None) -> dict:
        url = f"{TMDB_BASE}{path}"
        response = self.client.get(url, params=params)
        response.raise_for_status()
        return response.json()

    def get_popular(self, page: int = 1) -> dict:
        return self._get("/movie/popular", {"page": page, "language": "en-US"})

    def get_top_rated(self, page: int = 1) -> dict:
        return self._get("/movie/top_rated", {"page": page, "language": "en-US"})

    def get_now_playing(self, page: int = 1) -> dict:
        return self._get("/movie/now_playing", {"page": page, "language": "en-US"})

    def get_trending(self, time_window: str = "week") -> dict:
        return self._get(f"/trending/movie/{time_window}", {"language": "en-US"})

    def get_movie_details(self, movie_id: int) -> dict:
        return self._get(
            f"/movie/{movie_id}",
            {"language": "en-US", "append_to_response": "release_dates,credits"},
        )

    def get_genre_list(self) -> list[dict]:
        data = self._get("/genre/movie/list", {"language": "en"})
        return data.get("genres", [])


def _collect_movie_ids(client: TmdbClient, pages_per_list: int = 5) -> list[int]:
    """Collect unique movie IDs from multiple TMDB list endpoints."""
    seen: set[int] = set()
    ordered: list[int] = []

    def _add_from(results: list[dict]):
        for item in results:
            mid = item.get("id")
            if mid and mid not in seen:
                seen.add(mid)
                ordered.append(mid)

    # Trending (single page)
    print("  Fetching trending...")
    _add_from(client.get_trending().get("results", []))

    for page in range(1, pages_per_list + 1):
        print(f"  Fetching popular page {page}/{pages_per_list}...")
        _add_from(client.get_popular(page).get("results", []))
        time.sleep(0.25)

    for page in range(1, pages_per_list + 1):
        print(f"  Fetching top-rated page {page}/{pages_per_list}...")
        _add_from(client.get_top_rated(page).get("results", []))
        time.sleep(0.25)

    for page in range(1, min(pages_per_list, 3) + 1):
        print(f"  Fetching now-playing page {page}...")
        _add_from(client.get_now_playing(page).get("results", []))
        time.sleep(0.25)

    return ordered


def seed_from_tmdb() -> None:
    settings = get_settings()

    token = settings.tmdb_access_token or settings.tmdb_api_key
    if not token:
        print("ERROR: No TMDB token configured. Set TMDB_ACCESS_TOKEN in .env")
        return

    print(f"Using TMDB {'access token' if settings.tmdb_access_token else 'api key'}")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    client = TmdbClient(token)

    try:
        # 1. Sync genres from TMDB
        print("\n[1/4] Syncing genres from TMDB...")
        tmdb_genres = client.get_genre_list()
        genres_by_id: dict[int, Genre] = {}

        for tg in tmdb_genres:
            gid = tg["id"]
            name = tg["name"]
            slug = TMDB_GENRE_SLUGS.get(gid, _slugify(name))

            genre = db.scalar(select(Genre).where(Genre.slug == slug))
            if genre is None:
                genre = Genre(name=name, slug=slug)
                db.add(genre)
                db.flush()

            genres_by_id[gid] = genre

        print(f"  {len(genres_by_id)} genres ready")

        # 2. Collect movie IDs from multiple lists
        print("\n[2/4] Collecting movie IDs...")
        movie_ids = _collect_movie_ids(client)
        print(f"  {len(movie_ids)} unique movies found")

        # 3. Fetch full details and upsert
        print("\n[3/4] Fetching movie details and inserting into database...")
        existing_slugs: set[str] = set(
            row[0] for row in db.execute(select(Movie.slug)).all()
        )

        inserted = 0
        updated = 0
        errors = 0

        for i, tmdb_id in enumerate(movie_ids):
            try:
                detail = client.get_movie_details(tmdb_id)
            except httpx.HTTPError as e:
                print(f"  ✗ Failed to fetch TMDB ID {tmdb_id}: {e}")
                errors += 1
                time.sleep(0.5)
                continue

            title = detail.get("title") or detail.get("original_title") or "Untitled"
            slug = _make_unique_slug(title, tmdb_id, existing_slugs)
            poster_path = detail.get("poster_path")
            backdrop_path = detail.get("backdrop_path")
            vote_avg = detail.get("vote_average", 0)
            vote_count = detail.get("vote_count", 0)

            # Extract certification
            cert = _get_certification(detail.get("release_dates", {}))

            # Extract language
            lang = detail.get("original_language", "en")
            spoken = detail.get("spoken_languages", [])
            if spoken:
                lang = spoken[0].get("english_name") or spoken[0].get("name") or lang

            # Build movie data
            movie_data = {
                "title": title,
                "description": detail.get("overview") or None,
                "synopsis": detail.get("tagline") or None,
                "poster_url": f"{IMAGE_BASE}/w500{poster_path}" if poster_path else None,
                "backdrop_url": f"{IMAGE_BASE}/w1280{backdrop_path}" if backdrop_path else None,
                "release_year": _year(detail.get("release_date")),
                "runtime_minutes": detail.get("runtime"),
                "maturity_rating": cert,
                "language": lang,
                "average_rating": round(vote_avg, 1),
                "rating_count": vote_count,
                "popularity": round(detail.get("popularity", 0), 1),
                "featured": i < 5,  # First 5 trending movies are featured
            }

            # Check if movie already exists (by slug)
            movie = db.scalar(select(Movie).where(Movie.slug == slug))
            if movie is None:
                movie = Movie(slug=slug, **movie_data)
                db.add(movie)
                inserted += 1
            else:
                for key, value in movie_data.items():
                    setattr(movie, key, value)
                updated += 1

            # Assign genres
            genre_ids = [g["id"] for g in detail.get("genres", [])]
            movie.genres = [genres_by_id[gid] for gid in genre_ids if gid in genres_by_id]

            # Progress
            if (i + 1) % 20 == 0 or i + 1 == len(movie_ids):
                print(f"  Processed {i + 1}/{len(movie_ids)} movies...")
                db.flush()

            # Rate-limit: TMDB allows ~40 requests per 10 seconds
            time.sleep(0.28)

        # 4. Create demo user
        print("\n[4/4] Ensuring demo user exists...")
        demo = db.scalar(select(User).where(User.username == "demo"))
        if demo is None:
            db.add(
                User(
                    username="demo",
                    email="demo@example.com",
                    hashed_password=hash_password("demo1234"),
                )
            )
            print("  Created demo user (demo / demo1234)")
        else:
            print("  Demo user already exists")

        db.commit()

        print(f"\n{'='*50}")
        print(f"  DONE!")
        print(f"  Inserted: {inserted} movies")
        print(f"  Updated:  {updated} movies")
        print(f"  Errors:   {errors}")
        print(f"  Genres:   {len(genres_by_id)}")
        print(f"{'='*50}")

    except Exception as e:
        db.rollback()
        print(f"\nFATAL ERROR: {e}")
        raise
    finally:
        client.close()
        db.close()


if __name__ == "__main__":
    seed_from_tmdb()
