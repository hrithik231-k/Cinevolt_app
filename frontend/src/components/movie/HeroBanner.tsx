"use client";

import { Info, Star } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import type { Movie } from "@/lib/types";

import MovieMetadata from "./MovieMetadata";
import WatchlistActionButton from "./WatchlistActionButton";
import { ActionLink } from "../ui/ActionButton";

export default function HeroBanner({ movies }: { movies: Movie[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (movies.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [movies.length]);

  if (movies.length === 0) return null;

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden">
      <div className="absolute inset-0">
        {movies.map((movie, index) => (
          <div
            key={movie.id}
            className={`absolute inset-0 min-h-[100svh] transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? "z-10 opacity-100" : "z-0 opacity-0"
            }`}
            aria-hidden={index !== currentIndex}
          >
            {movie.backdrop_url ? (
              <Image
                src={movie.backdrop_url}
                alt=""
                fill
                priority={index === 0 || index === currentIndex}
                sizes="100vw"
                className="object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,10,14,0.98)_0%,rgba(8,10,14,0.82)_32%,rgba(8,10,14,0.25)_68%,rgba(8,10,14,0.82)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--background)] to-transparent" />

            <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl items-end px-4 pb-24 pt-28 sm:px-6 lg:px-8">
              <div
                className={`max-w-2xl transition-all duration-700 ease-out ${
                  index === currentIndex ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                }`}
              >
                <div className="mb-4 inline-flex items-center gap-2 rounded-sm bg-[var(--accent)] px-3 py-1 text-xs font-black uppercase text-white">
                  Featured pick
                </div>
                <h1 className="max-w-[12ch] text-5xl font-black leading-[0.92] text-white sm:text-7xl lg:text-8xl">
                  {movie.title}
                </h1>
                <div className="mt-5">
                  <MovieMetadata movie={movie} />
                </div>
                <p className="mt-5 max-w-xl text-base leading-7 text-zinc-200 sm:text-lg">
                  {movie.synopsis ?? movie.description}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <ActionLink href={`/movie/${movie.id}#rate-movie`} icon={<Star size={20} fill="currentColor" />}>
                    Rate movie
                  </ActionLink>
                  <WatchlistActionButton movie={movie} />
                  <ActionLink href={`/movie/${movie.id}`} icon={<Info size={20} />} variant="ghost">
                    Details
                  </ActionLink>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
