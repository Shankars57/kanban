export function BoardSkeleton() {
  return (
    <div className="flex min-h-screen flex-col gap-8 px-4 py-6 sm:px-6 lg:px-10">
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <div className="h-4 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-10 w-64 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="h-10 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex w-[19rem] shrink-0 flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white/70 p-4 shadow-lg shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-950/70"
          >
            <div className="h-4 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((__, cardIndex) => (
                <div
                  key={cardIndex}
                  className="h-24 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
