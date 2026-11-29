import Link from 'next/link';
import { FileText, Plus, ArrowRight } from 'lucide-react';

export interface CreatorDraftItem {
  id: string;
  title: string;
  status: string;
}

const STATUS_BADGE_CLASS: Record<string, string> = {
  DRAFT: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
  SUBMITTED_FOR_REVIEW:
    'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  SUBMITTED_FOR_APPROVAL:
    'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  CHANGES_REQUESTED:
    'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
  REJECTED: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
  APPROVED:
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
};

export function MyDraftsSection({ drafts }: { drafts: CreatorDraftItem[] }) {
  return (
    <section
      aria-label="My Drafts"
      className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-6 shadow-sm space-y-4 mb-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[var(--text)] font-serif">
            My Drafts
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Track drafts you created and their current review status.
          </p>
        </div>

        <Link
          href="/dashboard/review"
          className="px-4 py-2 rounded-lg bg-[#E85D3F] hover:bg-[#D44D30] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Draft</span>
        </Link>
      </div>

      {drafts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--text-muted)]">
          You haven&apos;t created any drafts yet. Click &ldquo;Create New Draft&rdquo; to start.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {drafts.map((draft) => {
            const badgeClass =
              STATUS_BADGE_CLASS[draft.status] || STATUS_BADGE_CLASS.DRAFT;

            return (
              <Link
                key={draft.id}
                href={`/dashboard/review?contentId=${encodeURIComponent(draft.id)}`}
                className="p-4 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[#2E7D5B] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    <span className="text-sm font-semibold text-[var(--text)] truncate">
                      {draft.title || 'Untitled Draft'}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                </div>

                <div>
                  <span
                    className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full border ${badgeClass}`}
                  >
                    {draft.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
