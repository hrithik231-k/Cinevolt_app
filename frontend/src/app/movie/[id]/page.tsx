import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import Image from "next/image";

import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import FinishedActionButton from "@/components/movie/FinishedActionButton";
import MovieMetadata from "@/components/movie/MovieMetadata";
import MovieRail from "@/components/movie/MovieRail";
import RatingControl from "@/components/movie/RatingControl";
import WatchlistActionButton from "@/components/movie/WatchlistActionButton";
import { ActionLink } from "@/components/ui/ActionButton";
import { getMoreLikeThis, getMovieById } from "@/lib/api";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function MovieDetailPage({ params }: PageProps) {
  const { id } = await params;
  const movie = await getMovieById(id);

  if (!movie) {
    notFound();
  }

  const related = await getMoreLikeThis(movie);

  return (
    <main className="min-h-screen bg-[var(--background)] pb-24 text-white">
      <TopNav />
      <section className="relative isolate min-h-[72vh] overflow-hidden">
        {movie.backdrop_url ? (
          <Image src={movie.backdrop_url} alt="" fill priority sizes="100vw" className="object-cover" />
        ) : null}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,10,14,0.98),rgba(8,10,14,0.72),rgba(8,10,14,0.25))]" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[var(--background)] to-transparent" />

        <div className="relative z-10 mx-auto grid min-h-[72vh] max-w-7xl items-end gap-8 px-4 pb-16 pt-28 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
          <div className="hidden aspect-[2/3] overflow-hidden rounded-md bg-[var(--surface)] shadow-2xl shadow-black/50 ring-1 ring-white/10 lg:block">
            {movie.poster_url ? (
              <Image src={movie.poster_url} alt={`${movie.title} poster`} width={560} height={840} className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <span key={genre.slug} className="rounded-sm bg-white/10 px-3 py-1 text-xs font-bold text-zinc-200 ring-1 ring-white/10">
                  {genre.name}
                </span>
              ))}
            </div>
            <h1 className="text-5xl font-black leading-none text-white sm:text-7xl">{movie.title}</h1>
            <div className="mt-5">
              <MovieMetadata movie={movie} />
            </div>
            <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-200 sm:text-lg">
              {movie.synopsis ?? movie.description}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ActionLink href="#rate-movie" icon={<Star size={20} fill="currentColor" />}>
                Rate this movie
              </ActionLink>
              <WatchlistActionButton movie={movie} />
              <FinishedActionButton movie={movie} />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
        <section className="rounded-md border border-white/10 bg-white/[0.04] p-5">
          <h2 className="mb-3 text-xl font-black">Storyline</h2>
          <p className="leading-7 text-zinc-300">{movie.description}</p>
        </section>
        <section id="rate-movie" className="scroll-mt-24">
          <RatingControl movieId={movie.id} initialScore={movie.average_rating} />
        </section>
      </div>

      <div className="mt-10">
        <MovieRail title="Similar Movies" movies={related} />
      </div>
      <MobileNav />
    </main>
  );
}
