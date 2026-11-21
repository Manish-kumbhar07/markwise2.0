export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      {/* Slim instant top progress shimmer */}
      <div className="fixed top-0 inset-x-0 h-1 z-50 overflow-hidden bg-emerald-500/15">
        <div className="h-full w-1/2 bg-[#11212D] dark:bg-emerald-400 animate-pulse" />
      </div>
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-6 animate-pulse">
        <div className="h-8 w-56 rounded-xl bg-[var(--border)]/80" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-[var(--border)]/60" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-48 rounded-3xl bg-[var(--card)] border border-[var(--border)]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
