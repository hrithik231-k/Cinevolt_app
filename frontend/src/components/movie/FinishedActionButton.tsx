"use client";

import { CircleCheck, Eye } from "lucide-react";
import { useEffect, useState } from "react";

import type { Movie } from "@/lib/types";
import { addLocalFinishedMovie, isMovieFinished, removeLocalFinishedMovie } from "@/lib/watchlistStorage";

import { ActionButton } from "../ui/ActionButton";

export default function FinishedActionButton({ movie }: { movie: Movie }) {
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const Icon = finished ? CircleCheck : Eye;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFinished(isMovieFinished(movie.id));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [movie.id]);

  function handleClick() {
    if (busy) return;

    const nextFinished = !finished;
    setBusy(true);
    setFinished(nextFinished);

    if (nextFinished) {
      addLocalFinishedMovie(movie);
    } else {
      removeLocalFinishedMovie(movie.id);
    }

    setBusy(false);
  }

  return (
    <ActionButton
      type="button"
      icon={<Icon size={20} />}
      variant="secondary"
      aria-pressed={finished}
      aria-label={finished ? `Remove ${movie.title} from finished` : `Mark ${movie.title} as finished`}
      disabled={busy}
      onClick={handleClick}
    >
      {finished ? "Finished" : "Finished Watching"}
    </ActionButton>
  );
}
