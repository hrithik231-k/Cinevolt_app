"use client";

import { Trash2 } from "lucide-react";
import { MouseEvent, useEffect, useState } from "react";

import type { Movie } from "@/lib/types";
import { removeFromWatchlist } from "@/lib/watchlistClient";
import { readAddedWatchlistMovies, readRemovedPreviewIds, removeLocalWatchlistMovie } from "@/lib/watchlistStorage";

import MoviePosterCard from "./MoviePosterCard";

function getVisibleWatchlistMovies(initialMovies: Movie[]) {
  const removedIds = readRemovedPreviewIds();
  const seenIds = new Set<number>();

  return [...readAddedWatchlistMovies(), ...initialMovies].filter((movie) => {
    if (removedIds.has(movie.id) || seenIds.has(movie.id)) {
      return false;
    }

    seenIds.add(movie.id);
    return true;
  });
}

export default function WatchlistGrid({ initialMovies }: { initialMovies: Movie[] }) {
  const [movies, setMovies] = useState(initialMovies);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMovies(getVisibleWatchlistMovies(initialMovies));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [initialMovies]);

  async function handleRemove(event: MouseEvent<HTMLButtonElement>, movie: Movie) {
    event.preventDefault();
    event.stopPropagation();

    setMovies((current) => current.filter((item) => item.id !== movie.id));
    setStatus(`${movie.title} removed from your watchlist.`);
    removeLocalWatchlistMovie(movie.id);

    try {
      await removeFromWatchlist(movie.id);
    } catch {
      // The preview list still updates locally when the API is unavailable or the user is signed out.
    }
  }

  if (movies.length === 0) {
    return (
      <div className="mt-10 rounded-md border border-white/10 bg-white/[0.04] p-8 text-center">
        <h2 className="text-xl font-black text-white">Your watchlist is empty</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Movies you save will appear here.</p>
      </div>
    );
  }

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {movies.map((movie, index) => (
          <MoviePosterCard
            key={movie.id}
            movie={movie}
            priority={index < 4}
            showWatchlistButton={false}
            topRightAction={
              <button
                type="button"
                aria-label={`Remove ${movie.title} from watchlist`}
                onClick={(event) => void handleRemove(event, movie)}
                className="grid size-9 place-items-center rounded-full bg-black/65 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
              >
                <Trash2 size={17} />
              </button>
            }
          />
        ))}
      </div>
    </>
  );
}
