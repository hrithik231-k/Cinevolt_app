"use client";

import { Star } from "lucide-react";
import { useState } from "react";

export default function RatingControl({ initialScore = 8 }: { initialScore?: number }) {
  const [score, setScore] = useState(initialScore);

  return (
    <div className="rounded-md border border-white/10 bg-white/[0.06] p-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-sm font-bold text-white">Your Rating</span>
        <span className="inline-flex items-center gap-1 text-sm font-black text-amber-300">
          <Star size={16} fill="currentColor" />
          {score.toFixed(1)}
        </span>
      </div>
      <input
        aria-label="Movie rating"
        type="range"
        min="1"
        max="10"
        step="0.5"
        value={score}
        onChange={(event) => setScore(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-[var(--accent)]"
      />
    </div>
  );
}
