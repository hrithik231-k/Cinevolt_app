export type Genre = {
  id: number;
  name: string;
  slug: string;
};

export type Movie = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  synopsis: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  trailer_url: string | null;
  release_year: number | null;
  runtime_minutes: number | null;
  maturity_rating: string | null;
  language: string | null;
  average_rating: number;
  rating_count: number;
  popularity: number;
  featured: boolean;
  genres: Genre[];
};

export type MovieListResponse = {
  items: Movie[];
  total: number;
  page: number;
  page_size: number;
};

export type HomePageData = {
  featured: Movie[];
  trending: Movie[];
  topRated: Movie[];
  newReleases: Movie[];
  sciFi: Movie[];
  action: Movie[];
};

export type ImdbTitle = {
  imdb_id: string;
  title_type: string;
  primary_title: string;
  original_title: string | null;
  is_adult: boolean;
  start_year: number | null;
  end_year: number | null;
  runtime_minutes: number | null;
  genres: string | null;
  average_rating: number | null;
  num_votes: number | null;
};

export type ImdbSearchResponse = {
  items: ImdbTitle[];
  total: number;
  page: number;
  page_size: number;
  source: string;
};

export type ExternalMovieResult = {
  provider: string;
  provider_id: string;
  imdb_id: string | null;
  title: string;
  original_title: string | null;
  overview: string | null;
  release_year: number | null;
  runtime_minutes: number | null;
  poster_url: string | null;
  backdrop_url: string | null;
  rating: number | null;
  vote_count: number | null;
  genres: string[];
  cast_summary: string | null;
  detail_url: string | null;
};

export type ExternalMovieSearchResponse = {
  items: ExternalMovieResult[];
  total: number;
  page: number;
  page_size: number;
  source: string;
  note: string | null;
};
