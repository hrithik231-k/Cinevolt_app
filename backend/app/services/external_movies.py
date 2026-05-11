from __future__ import annotations

from urllib.parse import quote

import httpx

from ..config import get_settings
from ..schemas import ExternalMovieRead, ExternalMovieSearchResponse


TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p"
IMDB_SUGGEST_BASE = "https://v2.sg.media-imdb.com/suggestion"


def _year(value: str | None) -> int | None:
    if not value:
        return None
    try:
        return int(value[:4])
    except ValueError:
        return None


def _clean_poster(value: str | None) -> str | None:
    if not value or value == "N/A":
        return None
    return value


def _first_query_char(query: str) -> str:
    for character in query.lower():
        if character.isalnum():
            return character
    return "_"


async def _search_tmdb(query: str, page: int, page_size: int, include_adult: bool) -> ExternalMovieSearchResponse | None:
    settings = get_settings()
    if not settings.tmdb_api_key and not settings.tmdb_access_token:
        return None

    headers = {"Accept": "application/json"}
    params: dict[str, object] = {
        "query": query,
        "page": page,
        "include_adult": str(include_adult).lower(),
        "language": "en-US",
    }
    if settings.tmdb_access_token:
        headers["Authorization"] = f"Bearer {settings.tmdb_access_token}"
    else:
        params["api_key"] = settings.tmdb_api_key

    async with httpx.AsyncClient(timeout=12) as client:
        response = await client.get("https://api.themoviedb.org/3/search/movie", params=params, headers=headers)
        response.raise_for_status()
        payload = response.json()

    items = []
    for item in payload.get("results", [])[:page_size]:
        poster_path = item.get("poster_path")
        backdrop_path = item.get("backdrop_path")
        provider_id = str(item.get("id"))
        items.append(
            ExternalMovieRead(
                provider="tmdb",
                provider_id=provider_id,
                title=item.get("title") or item.get("original_title") or "Untitled",
                original_title=item.get("original_title"),
                overview=item.get("overview") or None,
                release_year=_year(item.get("release_date")),
                poster_url=f"{TMDB_IMAGE_BASE}/w500{poster_path}" if poster_path else None,
                backdrop_url=f"{TMDB_IMAGE_BASE}/w1280{backdrop_path}" if backdrop_path else None,
                rating=item.get("vote_average"),
                vote_count=item.get("vote_count"),
                detail_url=f"https://www.themoviedb.org/movie/{provider_id}",
            )
        )

    return ExternalMovieSearchResponse(
        items=items,
        total=int(payload.get("total_results", len(items))),
        page=page,
        page_size=page_size,
        source="TMDb",
    )


async def _search_omdb(query: str, page: int, page_size: int) -> ExternalMovieSearchResponse | None:
    settings = get_settings()
    if not settings.omdb_api_key:
        return None

    params = {"apikey": settings.omdb_api_key, "s": query, "type": "movie", "page": page, "r": "json"}
    async with httpx.AsyncClient(timeout=12) as client:
        response = await client.get("https://www.omdbapi.com/", params=params)
        response.raise_for_status()
        payload = response.json()

    if payload.get("Response") == "False":
        return ExternalMovieSearchResponse(items=[], total=0, page=page, page_size=page_size, source="OMDb")

    items = []
    for item in payload.get("Search", [])[:page_size]:
        imdb_id = item.get("imdbID")
        items.append(
            ExternalMovieRead(
                provider="omdb",
                provider_id=imdb_id,
                imdb_id=imdb_id,
                title=item.get("Title", "Untitled"),
                release_year=_year(item.get("Year")),
                poster_url=_clean_poster(item.get("Poster")),
                detail_url=f"https://www.imdb.com/title/{imdb_id}/" if imdb_id else None,
            )
        )

    return ExternalMovieSearchResponse(
        items=items,
        total=int(payload.get("totalResults", len(items))),
        page=page,
        page_size=page_size,
        source="OMDb",
    )


async def _search_imdb_suggestion(query: str, page: int, page_size: int) -> ExternalMovieSearchResponse:
    first = _first_query_char(query)
    encoded = quote(query.strip().lower())
    url = f"{IMDB_SUGGEST_BASE}/{first}/{encoded}.json"

    async with httpx.AsyncClient(timeout=12) as client:
        response = await client.get(url, headers={"Accept": "application/json"})
        response.raise_for_status()
        payload = response.json()

    raw_items = [
        item
        for item in payload.get("d", [])
        if item.get("id", "").startswith("tt") and item.get("qid") in {"movie", "tvMovie"}
    ]
    start = (page - 1) * page_size
    paged_items = raw_items[start : start + page_size]

    items = []
    for item in paged_items:
        imdb_id = item.get("id")
        image = item.get("i") or {}
        items.append(
            ExternalMovieRead(
                provider="imdb-suggest",
                provider_id=imdb_id,
                imdb_id=imdb_id,
                title=item.get("l", "Untitled"),
                release_year=item.get("y"),
                poster_url=image.get("imageUrl"),
                cast_summary=item.get("s"),
                detail_url=f"https://www.imdb.com/title/{imdb_id}/" if imdb_id else None,
            )
        )

    return ExternalMovieSearchResponse(
        items=items,
        total=len(raw_items),
        page=page,
        page_size=page_size,
        source="IMDb suggestion",
        note="Development fallback. For production-scale metadata and images, configure TMDB_API_KEY or OMDB_API_KEY.",
    )


async def search_external_movies(
    query: str,
    *,
    page: int,
    page_size: int,
    include_adult: bool,
) -> ExternalMovieSearchResponse:
    for provider in (
        lambda: _search_tmdb(query, page, page_size, include_adult),
        lambda: _search_omdb(query, page, page_size),
    ):
        try:
            result = await provider()
        except httpx.HTTPError:
            result = None

        if result is not None:
            return result

    try:
        return await _search_imdb_suggestion(query, page, page_size)
    except httpx.HTTPError:
        return ExternalMovieSearchResponse(
            items=[],
            total=0,
            page=page,
            page_size=page_size,
            source="none",
            note="No external movie provider is configured and the development fallback is unavailable.",
        )
