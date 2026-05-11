"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--background)] px-6 text-white">
      <div className="max-w-md rounded-md border border-white/10 bg-white/[0.05] p-8 text-center">
        <AlertTriangle className="mx-auto text-[var(--focus)]" size={40} />
        <h1 className="mt-5 text-2xl font-black">Something went wrong</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-400">The page could not load cleanly.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-bold text-black transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
        >
          <RefreshCw size={18} />
          Retry
        </button>
      </div>
    </main>
  );
}
