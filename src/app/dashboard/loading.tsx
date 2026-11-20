export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--border)]">
        <div className="space-y-2.5">
          <div className="h-5 w-36 rounded-full bg-[var(--border)]/70" />
          <div className="h-8 w-64 rounded-xl bg-[var(--border)]/80" />
          <div className="h-4 w-80 max-w-full rounded-lg bg-[var(--border)]/50" />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-28 rounded-xl bg-[var(--border)]/70" />
          <div className="h-9 w-32 rounded-xl bg-[var(--border)]/70" />
        </div>
      </div>

      {/* KPI cards row skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-28 rounded-3xl bg-[var(--card)] border border-[var(--border)] p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-[var(--border)]/70" />
            <div className="h-7 w-16 rounded-lg bg-[var(--border)]/80" />
            <div className="h-3 w-32 rounded bg-[var(--border)]/50" />
          </div>
        ))}
      </div>

      {/* Main panel skeleton */}
      <div className="rounded-3xl bg-[var(--card)] border border-[var(--border)] p-6 space-y-4">
        <div className="h-5 w-48 rounded-lg bg-[var(--border)]/70" />
        <div className="h-44 w-full rounded-2xl bg-[var(--background)] border border-[var(--border)]" />
      </div>
    </div>
  );
}
