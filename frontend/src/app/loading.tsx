import PosterSkeleton from "@/components/movie/PosterSkeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-[var(--background)] px-4 pb-24 pt-28 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="h-[48vh] animate-pulse rounded-md bg-white/10" />
        <div className="mt-10 h-6 w-52 animate-pulse rounded bg-white/10" />
        <div className="mt-5 flex gap-4 overflow-hidden">
          {Array.from({ length: 8 }).map((_, index) => (
            <PosterSkeleton key={index} />
          ))}
        </div>
      </div>
    </main>
  );
}
