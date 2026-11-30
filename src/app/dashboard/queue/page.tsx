import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CheckCircle2, ArrowRight, Clock, User } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { getCurrentUserRole } from '@/lib/auth-utils';

export const dynamic = 'force-dynamic';

export default async function ReviewerQueuePage() {
  const [role, { workspaceId, userId }] = await Promise.all([
    getCurrentUserRole(),
    requireUserWorkspace(),
  ]);

  if (role !== 'BRAND_REVIEWER' && role !== 'LEGAL_REVIEWER') {
    redirect('/dashboard');
  }

  const assignments = await prisma.reviewAssignment.findMany({
    where: {
      status: 'PENDING',
      content: { workspaceId },
      OR: [{ reviewerId: userId }, { requiredRole: role }],
    },
    include: {
      content: {
        include: {
          issues: { select: { severity: true, status: true } },
          publishLogs: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      },
    },
    orderBy: { id: 'desc' },
  });

  const seenContentIds = new Set<string>();
  const contents = assignments
    .map((a) => a.content)
    .filter((c) => {
      if (seenContentIds.has(c.id)) return false;
      seenContentIds.add(c.id);
      return true;
    });

  const creatorIds = Array.from(
    new Set(contents.map((c) => c.createdById).filter((id): id is string => Boolean(id)))
  );
  const creators = creatorIds.length
    ? await prisma.user.findMany({
        where: { id: { in: creatorIds } },
        select: { id: true, email: true },
      })
    : [];
  const creatorMap = new Map(creators.map((u) => [u.id, u.email]));

  const queueTitle = role === 'LEGAL_REVIEWER' ? 'Legal Review Queue' : 'Brand Review Queue';

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border)] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] font-serif">
          {queueTitle}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {role === 'LEGAL_REVIEWER'
            ? 'Review high-risk claims and legal review assignments.'
            : 'Review submitted marketing drafts assigned to brand review.'}
        </p>
      </div>

      {contents.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-12 text-center space-y-3 shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h2 className="text-lg font-bold text-[var(--text)] font-serif">
            No pending reviews. You&apos;re all caught up!
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            New submissions assigned to your queue will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {contents.map((item) => {
            const creatorEmail = item.createdById
              ? creatorMap.get(item.createdById) || 'Workspace Creator'
              : 'Workspace Creator';
            const submittedAt = item.publishLogs[0]?.createdAt
              ? new Date(item.publishLogs[0].createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Recently submitted';

            const openHigh = item.issues.filter(
              (i) => i.status === 'OPEN' && i.severity === 'HIGH'
            ).length;
            const openMedium = item.issues.filter(
              (i) => i.status === 'OPEN' && i.severity === 'MEDIUM'
            ).length;
            const openLow = item.issues.filter(
              (i) => i.status === 'OPEN' && i.severity === 'LOW'
            ).length;

            return (
              <div
                key={item.id}
                className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-bold text-[var(--text)] truncate">
                      {item.title || 'Untitled Draft'}
                    </h2>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      {item.status.replace(/_/g, ' ')}
                    </span>
                    {openHigh > 0 && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
                        {openHigh} High
                      </span>
                    )}
                    {openMedium > 0 && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                        {openMedium} Med
                      </span>
                    )}
                    {openLow > 0 && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
                        {openLow} Low
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      <span>{creatorEmail}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{submittedAt}</span>
                    </span>
                  </div>
                </div>

                <Link
                  href={`/dashboard/review?contentId=${encodeURIComponent(item.id)}`}
                  className="px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <span>Review</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
