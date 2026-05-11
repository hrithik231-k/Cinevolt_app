import { Bell, CalendarDays, Clock, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import { getHomePageData } from "@/lib/api";
import type { Movie } from "@/lib/types";

const upcomingMovie = {
  title: "Neon Horizon",
  releaseDate: "June 12, 2026",
  description: "A new sci-fi thriller will be available to rate and track soon.",
};

function releaseDate(movie: Movie) {
  return movie.release_year ? String(movie.release_year) : "Coming soon";
}

export default async function NotificationsPage() {
  const data = await getHomePageData();
  const newReleases = data.newReleases.slice(0, 5);

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 pb-24 pt-24 text-white sm:px-6 lg:px-8">
      <TopNav />
      <section className="mx-auto max-w-5xl">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-md bg-[var(--accent)] text-white">
            <Bell size={22} />
          </span>
          <div>
            <p className="text-sm font-bold uppercase text-[var(--accent-cool)]">Notifications</p>
            <h1 className="text-4xl font-black sm:text-6xl">Movie alerts</h1>
          </div>
        </div>

        <div className="mt-10 grid gap-6">
          <section>
            <div className="mb-5 flex items-center gap-2 text-sm font-black uppercase text-zinc-300">
              <CalendarDays size={18} className="text-[var(--accent-cool)]" />
              New releases
            </div>
            <div className="grid gap-3">
              {newReleases.map((movie) => (
                <Link
                  key={movie.id}
                  href={`/movie/${movie.id}`}
                  className="group grid grid-cols-[64px_1fr] gap-4 rounded-md border border-white/10 bg-black/20 p-3 transition hover:border-white/25 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
                >
                  <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-[var(--surface)]">
                    {movie.poster_url ? (
                      <Image
                        src={movie.poster_url}
                        alt={`${movie.title} poster`}
                        fill
                        sizes="64px"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 py-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="truncate text-base font-black text-white">{movie.title}</h2>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-cool)]">
                        <CalendarDays size={14} />
                        {releaseDate(movie)}
                      </span>
                    </div>
                    <p className="mt-2 clamp-2 text-sm leading-6 text-zinc-300">
                      {movie.synopsis ?? movie.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-[color:rgb(32_199_215/0.35)] bg-[color:rgb(32_199_215/0.08)] p-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-black uppercase text-[var(--accent-cool)]">
              <Sparkles size={18} />
              Upcoming
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-black text-white">{upcomingMovie.title}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-300">{upcomingMovie.description}</p>
              </div>
              <div className="inline-flex w-fit items-center gap-2 rounded-md bg-black/25 px-3 py-2 text-sm font-bold text-white ring-1 ring-white/10">
                <Clock size={16} className="text-[var(--accent-cool)]" />
                {upcomingMovie.releaseDate}
              </div>
            </div>
          </section>
        </div>
      </section>
      <MobileNav />
    </main>
  );
}
