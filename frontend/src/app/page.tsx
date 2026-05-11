import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import HeroBanner from "@/components/movie/HeroBanner";
import MovieRail from "@/components/movie/MovieRail";
import { getHomePageData } from "@/lib/api";

export default async function Home() {
  const data = await getHomePageData();

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--background)] pb-24 text-white">
      <TopNav />
      <HeroBanner movies={data.featured} />
      <div className="mt-8 space-y-8">
        <MovieRail title="Trending Now" movies={data.trending} />
        <MovieRail title="Top Rated" movies={data.topRated} />
        <MovieRail title="New Releases" movies={data.newReleases} />
        <MovieRail title="Mind-Bending Sci-Fi" movies={data.sciFi} />
        <MovieRail title="Action Hits" movies={data.action} />
      </div>
      <MobileNav />
    </main>
  );
}
