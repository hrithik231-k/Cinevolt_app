"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

import type { Movie } from "@/lib/types";

import MoviePosterCard from "./MoviePosterCard";

export default function MovieRail({ title, movies }: { title: string; movies: Movie[] }) {
  const railRef = useRef<HTMLDivElement>(null);

  function scrollBy(direction: "left" | "right") {
    const rail = railRef.current;
    if (!rail) {
      return;
    }

    rail.scrollBy({
      left: direction === "left" ? -rail.clientWidth * 0.86 : rail.clientWidth * 0.86,
      behavior: "smooth",
    });
  }

  if (movies.length === 0) {
    return null;
  }

  return (
    <section className="group/rail">
      <div className="mb-3 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <h2 className="text-lg font-black text-white sm:text-xl">{title}</h2>
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollBy("left")}
            className="grid size-9 place-items-center rounded-md bg-white/10 text-white opacity-70 ring-1 ring-white/10 transition hover:bg-white/20 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollBy("right")}
            className="grid size-9 place-items-center rounded-md bg-white/10 text-white opacity-70 ring-1 ring-white/10 transition hover:bg-white/20 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div
        ref={railRef}
        className="movie-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-4 pb-4 sm:px-6 lg:px-8"
      >
        {movies.map((movie, index) => (
          <MoviePosterCard key={movie.id} movie={movie} priority={index < 2} />
        ))}
      </div>
    </section>
  );
}
