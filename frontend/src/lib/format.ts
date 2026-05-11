export function formatRuntime(minutes: number | null): string | null {
  if (!minutes) {
    return null;
  }

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours ? `${hours}h ${mins}m` : `${mins}m`;
}

export function formatRating(value: number): string {
  return value.toFixed(value % 1 === 0 ? 0 : 1);
}
