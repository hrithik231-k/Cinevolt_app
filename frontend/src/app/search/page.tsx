import { Search } from "lucide-react";

import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import ExternalMovieResults from "@/components/movie/ExternalMovieResults";
import MoviePosterCard from "@/components/movie/MoviePosterCard";
import { getExternalMovieSearchResults, getSearchResults } from "@/lib/api";

type PageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: PageProps) {
  const { q = "" } = await searchParams;
  const [movies, externalResults] = await Promise.all([getSearchResults(q), getExternalMovieSearchResults(q)]);

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 pb-24 pt-24 text-white sm:px-6 lg:px-8">
      <TopNav />
      <section className="mx-auto max-w-7xl">
        <form className="relative max-w-2xl" action="/search">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search movies, moods, genres"
            className="h-14 w-full rounded-md border border-white/10 bg-white/[0.06] pl-12 pr-4 text-lg font-semibold text-white outline-none transition placeholder:text-zinc-500 focus:border-[var(--focus)]"
          />
        </form>
        <h1 className="mt-10 text-3xl font-black sm:text-5xl">{q ? `Results for "${q}"` : "Search"}</h1>
        {movies.length > 0 ? (
          <>
            <h2 className="mt-8 text-lg font-black">Curated Catalog</h2>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {movies.map((movie) => (
                <MoviePosterCard key={movie.id} movie={movie} />
              ))}
            </div>
          </>
        ) : null}

        {q ? (
          <div className="mt-10">
            <ExternalMovieResults
              items={externalResults.items}
              total={externalResults.total}
              source={externalResults.source}
              note={externalResults.note}
            />
          </div>
        ) : (
          <div className="mt-10 rounded-md border border-white/10 bg-white/[0.04] p-6 text-sm leading-6 text-zinc-300">
            Search by movie title to query the global provider.
          </div>
        )}
      </section>
      <MobileNav />
    </main>
  );
}
