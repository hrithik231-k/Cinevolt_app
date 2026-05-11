import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import FinishedGrid from "@/components/movie/FinishedGrid";
import { getHomePageData } from "@/lib/api";

export default async function FinishedPage() {
  const data = await getHomePageData();
  const finishedPreview = data.trending.slice(0, 8);

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 pb-24 pt-24 text-white sm:px-6 lg:px-8">
      <TopNav />
      <section className="mx-auto max-w-7xl">
        <p className="text-sm font-bold uppercase text-[var(--accent-cool)]">Completed</p>
        <h1 className="mt-3 text-4xl font-black sm:text-6xl">Finished</h1>
        <FinishedGrid initialMovies={finishedPreview} />
      </section>
      <MobileNav />
    </main>
  );
}
