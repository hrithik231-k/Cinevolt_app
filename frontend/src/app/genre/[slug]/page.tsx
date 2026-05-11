import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import MoviePosterCard from "@/components/movie/MoviePosterCard";
import { getGenreMovies } from "@/lib/api";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default async function GenrePage({ params }: PageProps) {
  const { slug } = await params;
  const movies = await getGenreMovies(slug);

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 pb-24 pt-24 text-white sm:px-6 lg:px-8">
      <TopNav />
      <section className="mx-auto max-w-7xl">
        <p className="text-sm font-bold uppercase text-[var(--accent-cool)]">Genre</p>
        <h1 className="mt-3 text-4xl font-black sm:text-6xl">{titleFromSlug(slug)}</h1>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {movies.map((movie) => (
            <MoviePosterCard key={movie.id} movie={movie} />
          ))}
        </div>
      </section>
      <MobileNav />
    </main>
  );
}
