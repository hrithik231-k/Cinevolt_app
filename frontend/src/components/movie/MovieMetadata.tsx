import { Calendar, Clock, Shield, Star } from "lucide-react";

import { formatRating, formatRuntime } from "@/lib/format";
import type { Movie } from "@/lib/types";

export default function MovieMetadata({ movie, compact = false }: { movie: Movie; compact?: boolean }) {
  const runtime = formatRuntime(movie.runtime_minutes);
  const iconSize = compact ? 14 : 16;

  return (
    <div className={`flex flex-wrap items-center gap-3 ${compact ? "text-xs" : "text-sm"} text-zinc-300`}>
      <span className="inline-flex items-center gap-1 font-bold text-amber-300">
        <Star size={iconSize} fill="currentColor" />
        {formatRating(movie.average_rating)}
      </span>
      {movie.release_year ? (
        <span className="inline-flex items-center gap-1">
          <Calendar size={iconSize} />
          {movie.release_year}
        </span>
      ) : null}
      {runtime ? (
        <span className="inline-flex items-center gap-1">
          <Clock size={iconSize} />
          {runtime}
        </span>
      ) : null}
      {movie.maturity_rating ? (
        <span className="inline-flex items-center gap-1">
          <Shield size={iconSize} />
          {movie.maturity_rating}
        </span>
      ) : null}
    </div>
  );
}
