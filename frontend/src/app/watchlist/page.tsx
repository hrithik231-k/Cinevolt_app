import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import WatchlistGrid from "@/components/movie/WatchlistGrid";
import { getHomePageData } from "@/lib/api";

export default async function WatchlistPage() {
  const data = await getHomePageData();
  const savedPreview = data.topRated.slice(0, 8);

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 pb-24 pt-24 text-white sm:px-6 lg:px-8">
      <TopNav />
      <section className="mx-auto max-w-7xl">
        <p className="text-sm font-bold uppercase text-[var(--accent-cool)]">Saved</p>
        <h1 className="mt-3 text-4xl font-black sm:text-6xl">Watchlist</h1>
        <WatchlistGrid initialMovies={savedPreview} />
      </section>
      <MobileNav />
    </main>
  );
}
