"use client";

import { Check, Plus } from "lucide-react";
import { MouseEvent, useEffect, useState } from "react";

import type { Movie } from "@/lib/types";
import { addToWatchlist, removeFromWatchlist } from "@/lib/watchlistClient";
import { addLocalWatchlistMovie, isMovieInLocalWatchlist, removeLocalWatchlistMovie } from "@/lib/watchlistStorage";

export default function WatchlistButton({ movie }: { movie: Movie }) {
  const [saved, setSaved] = useState(false);
  const Icon = saved ? Check : Plus;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSaved(isMovieInLocalWatchlist(movie.id));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [movie.id]);

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    const nextSaved = !saved;
    setSaved(nextSaved);

    if (nextSaved) {
      addLocalWatchlistMovie(movie);
      try {
        await addToWatchlist(movie.id);
      } catch {
        // Local watchlist still works when the API is unavailable or the user is signed out.
      }
    } else {
      removeLocalWatchlistMovie(movie.id);
      try {
        await removeFromWatchlist(movie.id);
      } catch {
        // Local watchlist still updates even if the backend delete cannot complete.
      }
    }
  }

  return (
    <button
      type="button"
      aria-label={saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
      aria-pressed={saved}
      onClick={(event) => void handleClick(event)}
      className="grid size-9 place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
    >
      <Icon size={18} />
    </button>
  );
}
