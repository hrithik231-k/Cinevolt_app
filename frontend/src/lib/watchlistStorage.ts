import type { Movie } from "./types";

const addedMoviesKey = "cinevault.watchlist.addedMovies";
const removedPreviewKey = "cinevault.watchlist.removedPreviewIds";
const finishedMoviesKey = "cinevault.finished.movies";
const removedFinishedKey = "cinevault.finished.removedIds";

function readJson<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "") as T;
  } catch {
    return fallback;
  }
}

function writeRemovedIds(ids: Set<number>) {
  window.localStorage.setItem(removedPreviewKey, JSON.stringify([...ids]));
}

function writeRemovedFinishedIds(ids: Set<number>) {
  window.localStorage.setItem(removedFinishedKey, JSON.stringify([...ids]));
}

export function readAddedWatchlistMovies() {
  return readJson<Movie[]>(addedMoviesKey, []);
}

export function readRemovedPreviewIds() {
  return new Set<number>(readJson<number[]>(removedPreviewKey, []));
}

export function isMovieInLocalWatchlist(movieId: number) {
  return readAddedWatchlistMovies().some((movie) => movie.id === movieId);
}

export function addLocalWatchlistMovie(movie: Movie) {
  const movies = readAddedWatchlistMovies().filter((item) => item.id !== movie.id);
  window.localStorage.setItem(addedMoviesKey, JSON.stringify([movie, ...movies]));

  const removedIds = readRemovedPreviewIds();
  removedIds.delete(movie.id);
  writeRemovedIds(removedIds);
}

export function removeLocalWatchlistMovie(movieId: number) {
  const movies = readAddedWatchlistMovies().filter((movie) => movie.id !== movieId);
  window.localStorage.setItem(addedMoviesKey, JSON.stringify(movies));

  const removedIds = readRemovedPreviewIds();
  removedIds.add(movieId);
  writeRemovedIds(removedIds);
}

// Finished movies storage functions
export function readFinishedMovies() {
  return readJson<Movie[]>(finishedMoviesKey, []);
}

export function readRemovedFinishedIds() {
  return new Set<number>(readJson<number[]>(removedFinishedKey, []));
}

export function isMovieFinished(movieId: number) {
  return readFinishedMovies().some((movie) => movie.id === movieId);
}

export function addLocalFinishedMovie(movie: Movie) {
  const movies = readFinishedMovies().filter((item) => item.id !== movie.id);
  window.localStorage.setItem(finishedMoviesKey, JSON.stringify([movie, ...movies]));

  const removedIds = readRemovedFinishedIds();
  removedIds.delete(movie.id);
  writeRemovedFinishedIds(removedIds);
}

export function removeLocalFinishedMovie(movieId: number) {
  const movies = readFinishedMovies().filter((movie) => movie.id !== movieId);
  window.localStorage.setItem(finishedMoviesKey, JSON.stringify(movies));

  const removedIds = readRemovedFinishedIds();
  removedIds.add(movieId);
  writeRemovedFinishedIds(removedIds);
}
