import { fallbackMovies } from "./fallbackMovies";
import type {
  ExternalMovieSearchResponse,
  HomePageData,
  ImdbSearchResponse,
  ImdbTitle,
  Movie,
  MovieListResponse,
} from "./types";

const apiBaseUrl =
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://127.0.0.1:8080";

function movieList(items: Movie[], pageSize = items.length): MovieListResponse {
  return {
    items,
    total: items.length,
    page: 1,
    page_size: pageSize,
  };
}

async function getJson<T>(path: string, fallback: T, revalidate = 60): Promise<T> {
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate },
    });

    if (!response.ok) {
      return fallback;
    }

    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

function byPopularity(items: Movie[]) {
  return [...items].sort((a, b) => b.popularity - a.popularity);
}

function byRating(items: Movie[]) {
  return [...items].sort((a, b) => b.average_rating - a.average_rating || b.rating_count - a.rating_count);
}

function byRelease(items: Movie[]) {
  return [...items].sort((a, b) => (b.release_year ?? 0) - (a.release_year ?? 0));
}

export async function getHomePageData(): Promise<HomePageData> {
  const featured = fallbackMovies.find((movie) => movie.featured) ?? fallbackMovies[0];

  const [trending, topRated, newReleases, sciFi, action] = await Promise.all([
    getJson<MovieListResponse>("/movies/trending?page_size=18", movieList(byPopularity(fallbackMovies), 18)),
    getJson<MovieListResponse>("/movies/top-rated?page_size=18", movieList(byRating(fallbackMovies), 18)),
    getJson<MovieListResponse>("/movies/new-releases?page_size=18", movieList(byRelease(fallbackMovies), 18)),
    getJson<MovieListResponse>(
      "/movies?genre=sci-fi&page_size=18",
      movieList(fallbackMovies.filter((movie) => movie.genres.some((genre) => genre.slug === "sci-fi")), 18),
    ),
    getJson<MovieListResponse>(
      "/movies?genre=action&page_size=18",
      movieList(fallbackMovies.filter((movie) => movie.genres.some((genre) => genre.slug === "action")), 18),
    ),
  ]);

  return {
    featured: trending.items.slice(0, 5),
    trending: trending.items,
    topRated: topRated.items,
    newReleases: newReleases.items,
    sciFi: sciFi.items,
    action: action.items,
  };
}

export async function getMovieById(id: string): Promise<Movie | null> {
  const fallback = fallbackMovies.find((movie) => String(movie.id) === id) ?? null;
  return getJson<Movie | null>(`/movies/${id}`, fallback);
}

export async function getSearchResults(query: string): Promise<Movie[]> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    const response = await getJson<MovieListResponse>("/movies?page_size=48", movieList(byPopularity(fallbackMovies), 48));
    return response.items;
  }

  const localMatches = normalized
    ? fallbackMovies.filter((movie) => {
        const haystack = [
          movie.title,
          movie.description,
          movie.synopsis,
          ...movie.genres.map((genre) => genre.name),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalized);
      })
    : byPopularity(fallbackMovies);

  const response = await getJson<MovieListResponse>(
    `/movies/search?q=${encodeURIComponent(query)}&page_size=48`,
    movieList(localMatches, 48),
  );
  return response.items;
}

export async function getImdbSearchResults(query: string): Promise<ImdbSearchResponse> {
  if (!query.trim()) {
    return {
      items: [],
      total: 0,
      page: 1,
      page_size: 48,
      source: "IMDb non-commercial datasets",
    };
  }

  return getJson<ImdbSearchResponse>(
    `/imdb/search?q=${encodeURIComponent(query)}&page_size=48`,
    {
      items: [],
      total: 0,
      page: 1,
      page_size: 48,
      source: "IMDb non-commercial datasets",
    },
    60 * 60,
  );
}

export async function getExternalMovieSearchResults(query: string): Promise<ExternalMovieSearchResponse> {
  if (!query.trim()) {
    return {
      items: [],
      total: 0,
      page: 1,
      page_size: 48,
      source: "none",
      note: null,
    };
  }

  return getJson<ExternalMovieSearchResponse>(
    `/external/movies/search?q=${encodeURIComponent(query)}&page_size=48`,
    {
      items: [],
      total: 0,
      page: 1,
      page_size: 48,
      source: "none",
      note: "Movie provider unavailable.",
    },
    60 * 60,
  );
}

export function imdbTitleToDisplayMovie(title: ImdbTitle): Movie {
  return {
    id: Number(title.imdb_id.replace(/\D/g, "").slice(-8)) || 0,
    title: title.primary_title,
    slug: title.imdb_id,
    description: title.genres ? `${title.genres.replaceAll(",", " / ")} from the IMDb title index.` : "IMDb title index result.",
    synopsis: title.original_title && title.original_title !== title.primary_title ? `Original title: ${title.original_title}` : null,
    poster_url: null,
    backdrop_url: null,
    trailer_url: null,
    release_year: title.start_year,
    runtime_minutes: title.runtime_minutes,
    maturity_rating: title.title_type,
    language: null,
    average_rating: title.average_rating ?? 0,
    rating_count: title.num_votes ?? 0,
    popularity: title.num_votes ?? 0,
    featured: false,
    genres: title.genres
      ? title.genres.split(",").map((genre, index) => ({
          id: index,
          name: genre,
          slug: genre.toLowerCase().replaceAll(" ", "-"),
        }))
      : [],
  };
}

export async function getGenreMovies(slug: string): Promise<Movie[]> {
  const localMatches = fallbackMovies.filter((movie) => movie.genres.some((genre) => genre.slug === slug));
  const response = await getJson<MovieListResponse>(
    `/movies?genre=${encodeURIComponent(slug)}&page_size=48`,
    movieList(localMatches, 48),
  );
  return response.items;
}

export async function getMoreLikeThis(movie: Movie): Promise<Movie[]> {
  const fallbackByGenre = () => {
    const primaryGenre = movie.genres[0]?.slug;
    if (!primaryGenre) {
      return byPopularity(fallbackMovies).filter((item) => item.id !== movie.id).slice(0, 10);
    }

    return fallbackMovies
      .filter((item) => item.id !== movie.id && item.genres.some((genre) => genre.slug === primaryGenre))
      .slice(0, 12);
  };

  const similar = await getJson<Movie[]>(`/movies/${movie.id}/similar`, fallbackByGenre());
  if (similar.length > 0) {
    return similar;
  }

  const primaryGenre = movie.genres[0]?.slug;
  if (!primaryGenre) {
    return byPopularity(fallbackMovies).filter((item) => item.id !== movie.id).slice(0, 10);
  }

  const items = await getGenreMovies(primaryGenre);
  return items.filter((item) => item.id !== movie.id).slice(0, 12);
}
