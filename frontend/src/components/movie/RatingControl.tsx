"use client";

import { Check, Loader2, Star } from "lucide-react";
import { useCallback, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { getStoredToken, getStoredUser } from "@/lib/authStorage";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

type Props = {
  movieId: number;
  initialScore?: number;
};

export default function RatingControl({ movieId, initialScore = 0 }: Props) {
  const router = useRouter();
  const [score, setScore] = useState(initialScore);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const submitRating = useCallback(
    async (value: number) => {
      const token = getStoredToken();
      if (!token) {
        setStatus("error");
        setErrorMsg("Sign in to rate movies");
        return;
      }

      setStatus("saving");
      setErrorMsg("");

      try {
        const response = await fetch(`${apiBaseUrl}/movies/${movieId}/ratings`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ score: value }),
        });

        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(
            body?.detail ?? `Failed to save rating (${response.status})`,
          );
        }

        setStatus("saved");

        // Bust the Next.js router cache so navigating back shows the new rating
        startTransition(() => {
          router.refresh();
        });

        // Reset status after a brief moment
        setTimeout(() => setStatus("idle"), 2000);
      } catch (err) {
        setStatus("error");
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to save rating",
        );
      }
    },
    [movieId, router],
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(event.target.value);
    setScore(value);

    // Debounce the API call so we don't hammer the server while sliding
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => submitRating(value), 400);
  };

  return (
    <div className="rounded-md border border-white/10 bg-white/[0.06] p-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-sm font-bold text-white">Your Rating</span>
        <span className="inline-flex items-center gap-1 text-sm font-black text-amber-300">
          {status === "saving" ? (
            <Loader2 size={16} className="animate-spin" />
          ) : status === "saved" ? (
            <Check size={16} className="text-emerald-400" />
          ) : (
            <Star size={16} fill="currentColor" />
          )}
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
        onChange={handleChange}
        className="h-2 w-full cursor-pointer accent-[var(--accent)]"
      />
      {status === "error" && errorMsg && (
        <p className="mt-2 text-xs text-red-400">{errorMsg}</p>
      )}
      {status === "saved" && (
        <p className="mt-2 text-xs text-emerald-400">Rating saved!</p>
      )}
    </div>
  );
}
