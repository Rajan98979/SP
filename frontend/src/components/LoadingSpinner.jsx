export function LoadingSpinner({ label = 'Loading engineering data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-steel-600" role="status">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-steel-200 border-t-navy-900" />
      <p className="mt-3 text-sm font-medium tracking-wide text-steel-500">{label}</p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-steel-200 bg-white shadow-sm animate-pulse">
      <div className="aspect-[4/3] w-full bg-steel-200" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-24 rounded bg-steel-200" />
        <div className="h-5 w-3/4 rounded bg-steel-200" />
        <div className="h-3 w-full rounded bg-steel-100" />
        <div className="h-3 w-2/3 rounded bg-steel-100" />
        <div className="pt-2 flex gap-2">
          <div className="h-9 flex-1 rounded bg-steel-200" />
          <div className="h-9 flex-1 rounded bg-steel-200" />
        </div>
      </div>
    </div>
  );
}
