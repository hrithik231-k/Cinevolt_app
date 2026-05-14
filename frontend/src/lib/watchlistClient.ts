import { getStoredToken } from "./authStorage";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = getStoredToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function addToWatchlist(movieId: number) {
  const response = await fetch(`${apiBaseUrl}/watchlist/${movieId}`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: authHeaders(),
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
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error("Could not remove movie from watchlist");
  }
}
