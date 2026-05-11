"use client";

import { Trash2 } from "lucide-react";
import { MouseEvent, useEffect, useState } from "react";

import type { Movie } from "@/lib/types";
import { addLocalFinishedMovie, readRemovedFinishedIds, readFinishedMovies, removeLocalFinishedMovie } from "@/lib/watchlistStorage";

import MoviePosterCard from "./MoviePosterCard";

function getVisibleFinishedMovies(initialMovies: Movie[]) {
  const removedIds = readRemovedFinishedIds();
  const seenIds = new Set<number>();

  return [...readFinishedMovies(), ...initialMovies].filter((movie) => {
    if (removedIds.has(movie.id) || seenIds.has(movie.id)) {
      return false;
    }

    seenIds.add(movie.id);
    return true;
  });
}

export default function FinishedGrid({ initialMovies }: { initialMovies: Movie[] }) {
  const [movies, setMovies] = useState(initialMovies);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMovies(getVisibleFinishedMovies(initialMovies));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [initialMovies]);

  async function handleRemove(event: MouseEvent<HTMLButtonElement>, movie: Movie) {
    event.preventDefault();
    event.stopPropagation();

    setMovies((current) => current.filter((item) => item.id !== movie.id));
    setStatus(`${movie.title} removed from your finished list.`);
    removeLocalFinishedMovie(movie.id);
  }

  if (movies.length === 0) {
    return (
      <div className="mt-10 rounded-md border border-white/10 bg-white/[0.04] p-8 text-center">
        <h2 className="text-xl font-black text-white">You haven't finished any movies yet</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Movies you finish will appear here.</p>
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
                aria-label={`Remove ${movie.title} from finished`}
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
