import { Info, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { formatRating } from "@/lib/format";
import type { Movie } from "@/lib/types";

import WatchlistButton from "./WatchlistButton";

type MoviePosterCardProps = {
  movie: Movie;
  priority?: boolean;
  showWatchlistButton?: boolean;
  topRightAction?: ReactNode;
};

export default function MoviePosterCard({
  movie,
  priority = false,
  showWatchlistButton = true,
  topRightAction,
}: MoviePosterCardProps) {
  return (
    <article className="group w-[132px] shrink-0 sm:w-[154px] lg:w-[176px]">
      <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-[var(--surface)] shadow-2xl shadow-black/30 ring-1 ring-white/10">
        <Link
          href={`/movie/${movie.id}`}
          aria-label={`Open ${movie.title}`}
          className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus)]"
        />
        {movie.poster_url ? (
          <Image
            src={movie.poster_url}
            alt={`${movie.title} poster`}
            fill
            sizes="(max-width: 640px) 132px, (max-width: 1024px) 154px, 176px"
            priority={priority}
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center bg-zinc-900 px-4 text-center text-sm font-bold text-zinc-500">
            {movie.title}
          </div>
        )}
        {topRightAction ? <div className="absolute right-2 top-2 z-30">{topRightAction}</div> : null}
        {showWatchlistButton && !topRightAction ? <div className="absolute right-2 top-2 z-30"><WatchlistButton movie={movie} /></div> : null}
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/70 to-transparent p-3 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
              <Star size={14} fill="currentColor" />
              {formatRating(movie.average_rating)}
            </span>
            <div className="flex items-center gap-1">
              <Link
                href={`/movie/${movie.id}`}
                aria-label={`More about ${movie.title}`}
                className="grid size-9 place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
              >
                <Info size={17} />
              </Link>
            </div>
          </div>
          <p className="clamp-2 text-xs font-semibold leading-snug text-white">{movie.title}</p>
        </div>
      </div>
      <div className="mt-3 min-h-12">
        <h3 className="clamp-2 text-sm font-bold text-zinc-100">{movie.title}</h3>
        <p className="mt-1 truncate text-xs text-zinc-400">
          {movie.genres.map((genre) => genre.name).join(" / ")}
        </p>
      </div>
    </article>
  );
}
