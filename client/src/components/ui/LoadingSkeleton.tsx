export function StatCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-9 w-9 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="mt-4 h-7 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2.5 h-3 w-36 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ heightClass = 'h-64' }: { heightClass?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900`}
    >
      <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-2 h-3 w-56 rounded bg-slate-100 dark:bg-slate-800/70" />
      <div
        className={`mt-5 ${heightClass} w-full rounded-lg bg-slate-100 dark:bg-slate-800/60`}
      />
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex animate-pulse items-center justify-between gap-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="flex items-center gap-4">
            <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
