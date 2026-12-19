export function StatCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="glass-card animate-pulse rounded-[2rem] p-6"
        >
          <div className="flex items-center justify-between">
            <div className="h-3 w-24 rounded-full bg-black/10 dark:bg-white/10" />
            <div className="h-10 w-10 rounded-2xl bg-black/10 dark:bg-white/10" />
          </div>
          <div className="mt-5 h-8 w-32 rounded-lg bg-black/10 dark:bg-white/10" />
          <div className="mt-3 h-3 w-36 rounded-full bg-black/8 dark:bg-white/[0.06]" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ heightClass = 'h-64' }: { heightClass?: string }) {
  return (
    <div className="glass-card animate-pulse rounded-[2rem] p-6">
      <div className="h-5 w-40 rounded-lg bg-black/10 dark:bg-white/10" />
      <div className="mt-2 h-3 w-56 rounded-full bg-black/8 dark:bg-white/[0.06]" />
      <div
        className={`mt-5 ${heightClass} w-full rounded-[1.25rem] bg-black/6 dark:bg-white/[0.05]`}
      />
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-black/8 dark:divide-white/8">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex animate-pulse items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <div className="h-4 w-20 rounded-md bg-black/10 dark:bg-white/10" />
            <div className="h-4 w-44 rounded-md bg-black/10 dark:bg-white/10" />
          </div>
          <div className="flex items-center gap-4">
            <div className="h-5 w-16 rounded-full bg-black/10 dark:bg-white/10" />
            <div className="h-4 w-20 rounded-md bg-black/10 dark:bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
