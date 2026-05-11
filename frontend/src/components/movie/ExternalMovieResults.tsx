import { ExternalLink, Film, Star } from "lucide-react";
import Image from "next/image";

import { formatRuntime } from "@/lib/format";
import type { ExternalMovieResult } from "@/lib/types";

function formatVotes(votes: number | null) {
  if (!votes) {
    return null;
  }

  return new Intl.NumberFormat("en", { notation: "compact" }).format(votes);
}

export default function ExternalMovieResults({
  items,
  total,
  source,
  note,
}: {
  items: ExternalMovieResult[];
  total: number;
  source: string;
  note: string | null;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-md border border-white/10 bg-white/[0.04] p-6 text-sm text-zinc-300">
        No external movie matches found. {note}
      </div>
    );
  }

  return (
    <section className="rounded-md border border-white/10 bg-white/[0.04]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div>
          <h2 className="text-lg font-black">Global Movie Search</h2>
          <p className="mt-1 text-xs text-zinc-400">Source: {source}</p>
        </div>
        <span className="text-xs font-bold uppercase text-zinc-400">
          {new Intl.NumberFormat("en").format(total)} matches
        </span>
      </div>
      {note ? <p className="border-b border-white/10 px-4 py-3 text-xs text-zinc-400">{note}</p> : null}
      <div className="divide-y divide-white/10">
        {items.map((item) => {
          const runtime = formatRuntime(item.runtime_minutes);
          const votes = formatVotes(item.vote_count);
          return (
            <a
              key={`${item.provider}-${item.provider_id}`}
              href={item.detail_url ?? "#"}
              target={item.detail_url ? "_blank" : undefined}
              rel={item.detail_url ? "noreferrer" : undefined}
              className="grid grid-cols-[72px_1fr] gap-4 px-4 py-4 transition hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus)] sm:grid-cols-[86px_1fr_auto]"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-black/40 ring-1 ring-white/10">
                {item.poster_url ? (
                  <Image
                    src={item.poster_url}
                    alt={`${item.title} poster`}
                    fill
                    sizes="86px"
                    className="object-cover"
                    unoptimized={item.provider !== "tmdb"}
                  />
                ) : (
                  <div className="grid h-full place-items-center text-zinc-500">
                    <Film size={22} />
                  </div>
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-black text-white">{item.title}</h3>
                  {item.detail_url ? <ExternalLink size={14} className="text-zinc-500" /> : null}
                </div>
                {item.original_title && item.original_title !== item.title ? (
                  <p className="mt-1 text-sm text-zinc-400">Original: {item.original_title}</p>
                ) : null}
                <p className="mt-2 text-sm text-zinc-400">
                  {[item.release_year, runtime, item.genres.join(" / ") || item.cast_summary]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {item.overview ? <p className="clamp-2 mt-2 max-w-3xl text-sm leading-6 text-zinc-300">{item.overview}</p> : null}
              </div>
              <div className="col-span-2 flex items-center gap-4 text-sm text-zinc-300 sm:col-span-1 sm:justify-end">
                {item.rating ? (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                    <Star size={15} fill="currentColor" />
                    {item.rating.toFixed(1)}
                  </span>
                ) : null}
                {votes ? <span>{votes}</span> : null}
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
