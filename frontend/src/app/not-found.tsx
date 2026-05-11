import { Film } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--background)] px-6 text-white">
      <div className="max-w-md rounded-md border border-white/10 bg-white/[0.05] p-8 text-center">
        <Film className="mx-auto text-[var(--accent)]" size={44} />
        <h1 className="mt-5 text-3xl font-black">Title not found</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-400">This movie is not available in the catalog.</p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-white px-4 text-sm font-bold text-black transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
