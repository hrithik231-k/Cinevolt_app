"use client";

import { ChevronLeft, Star, StarOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import MobileNav from "@/components/layout/MobileNav";
import TopNav from "@/components/layout/TopNav";
import { getStoredToken, getStoredUser } from "@/lib/authStorage";

type RatedMovie = {
  id: number;
  movie_id: number;
  score: number;
  review: string | null;
  title: string;
  poster_url: string | null;
  release_year: number | null;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export default function RatingsPage() {
  const router = useRouter();
  const [ratings, setRatings] = useState<RatedMovie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = getStoredUser();
    const token = getStoredToken();
    if (!user || !token) {
      router.push("/login");
      return;
    }

    async function fetchRatings() {
      try {
        const response = await fetch(`${apiBaseUrl}/ratings/me`, {
          credentials: "include",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setRatings(data.items ?? data ?? []);
        }
      } catch {
        // Silently fail — show empty state
      } finally {
        setLoading(false);
      }
    }

    fetchRatings();
  }, [router]);

  return (
    <main className="min-h-screen bg-[var(--background)] text-white">
      <TopNav />
      <div className="mx-auto max-w-5xl px-4 pb-24 pt-24 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-white"
          >
            <ChevronLeft size={18} />
            Back to home
          </Link>
        </div>

        <div className="flex items-center gap-3 mb-10">
          <span className="grid size-11 place-items-center rounded-md bg-[var(--accent)] text-white">
            <Star size={22} />
          </span>
          <div>
            <p className="text-sm font-bold uppercase text-[var(--accent-cool)]">Your Reviews</p>
            <h1 className="text-4xl font-black sm:text-5xl">My Ratings</h1>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-lg border border-white/10 bg-white/5"
              />
            ))}
          </div>
        ) : ratings.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[var(--surface)] p-12 text-center">
            <StarOff size={48} className="mx-auto mb-4 text-zinc-600" />
            <h2 className="text-xl font-black text-white">No ratings yet</h2>
            <p className="mt-2 text-zinc-400">
              Start watching and rating movies to build your personal review history.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-6 py-3 text-sm font-bold text-white transition hover:bg-[var(--accent)]/90"
            >
              Browse movies
            </Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {ratings.map((r) => (
              <Link
                key={r.id}
                href={`/movie/${r.movie_id}`}
                className="group grid grid-cols-[64px_1fr_auto] gap-4 rounded-lg border border-white/10 bg-black/20 p-4 transition hover:border-white/25 hover:bg-white/[0.07]"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-[var(--surface)]">
                  {r.poster_url ? (
                    <Image
                      src={r.poster_url}
                      alt={`${r.title} poster`}
                      fill
                      sizes="64px"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 py-1">
                  <h2 className="truncate text-base font-black text-white">{r.title}</h2>
                  {r.release_year ? (
                    <p className="text-xs text-zinc-400">{r.release_year}</p>
                  ) : null}
                  {r.review ? (
                    <p className="mt-1 text-sm text-zinc-300 clamp-2">{r.review}</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-1 self-center rounded-md bg-yellow-500/15 px-3 py-1.5">
                  <Star size={16} className="fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-black text-yellow-200">{r.score}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <MobileNav />
    </main>
  );
}
