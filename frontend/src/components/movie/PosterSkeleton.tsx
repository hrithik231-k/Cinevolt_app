export default function PosterSkeleton() {
  return (
    <div className="w-[158px] shrink-0 sm:w-[184px] lg:w-[206px]">
      <div className="aspect-[2/3] animate-pulse rounded-md bg-white/10" />
      <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-white/10" />
      <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-white/10" />
    </div>
  );
}
