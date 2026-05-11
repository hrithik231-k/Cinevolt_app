const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export async function addToWatchlist(movieId: number) {
  const response = await fetch(`${apiBaseUrl}/watchlist/${movieId}`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("Could not add movie to watchlist");
  }
}

export async function removeFromWatchlist(movieId: number) {
  const response = await fetch(`${apiBaseUrl}/watchlist/${movieId}`, {
    method: "DELETE",
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("Could not remove movie from watchlist");
  }
}
