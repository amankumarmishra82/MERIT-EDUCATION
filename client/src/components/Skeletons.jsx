export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 h-40 w-full rounded-xl bg-slate-200" />
          <div className="mb-2 h-4 w-24 rounded bg-slate-200" />
          <div className="mb-2 h-6 w-3/4 rounded bg-slate-200" />
          <div className="mb-4 h-4 w-full rounded bg-slate-100" />
          <div className="flex gap-2">
            <div className="h-9 flex-1 rounded-lg bg-slate-200" />
            <div className="h-9 flex-1 rounded-lg bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#102D59]" />
      <p className="text-sm font-medium text-[#64748B]">{label}</p>
    </div>
  );
}
