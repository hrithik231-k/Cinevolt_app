"use client";

import { Check, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import type { Movie } from "@/lib/types";
import { addToWatchlist, removeFromWatchlist } from "@/lib/watchlistClient";
import { addLocalWatchlistMovie, isMovieInLocalWatchlist, removeLocalWatchlistMovie } from "@/lib/watchlistStorage";

import { ActionButton } from "../ui/ActionButton";

export default function WatchlistActionButton({ movie }: { movie: Movie }) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const Icon = saved ? Check : Plus;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSaved(isMovieInLocalWatchlist(movie.id));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [movie.id]);

  async function handleClick() {
    if (busy) return;

    const nextSaved = !saved;
    setBusy(true);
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

    setBusy(false);
  }

  return (
    <ActionButton
      type="button"
      icon={<Icon size={20} />}
      variant="secondary"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
      disabled={busy}
      onClick={() => void handleClick()}
    >
      {saved ? "In Watchlist" : "Watchlist"}
    </ActionButton>
  );
}
