import Link from 'next/link';
import { Award, ArrowRight, History, ShieldCheck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

export default async function CertificatesIndexPage() {
  const { workspaceId, workspaceName } = await requireUserWorkspace();

  const approvedContents = await prisma.content.findMany({
    where: { workspaceId, status: 'APPROVED' },
    include: {
      createdBy: { select: { email: true } },
      publishLogs: {
        where: { status: 'APPROVED' },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { id: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border)] pb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] font-serif">
            Approval Certificates
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Cryptographically hashed compliance certificates for approved content in {workspaceName}.
          </p>
        </div>
        <Link
          href="/dashboard/audit"
          className="px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-sm font-semibold text-[var(--text)] inline-flex items-center gap-2 transition-colors"
        >
          <History className="w-4 h-4" />
          <span>View Audit Log</span>
        </Link>
      </div>

      {approvedContents.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center space-y-3 shadow-sm">
          <Award className="w-12 h-12 text-[var(--text-muted)] mx-auto" />
          <h2 className="text-lg font-bold text-[var(--text)] font-serif">
            No approval certificates yet
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Certificates appear here automatically once submitted content is formally approved.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {approvedContents.map((item) => {
            const approvedAt = item.publishLogs[0]?.createdAt
              ? new Date(item.publishLogs[0].createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Approved';

            return (
              <div
                key={item.id}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[var(--text)] truncate">
                      {item.title || 'Untitled Draft'}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{approvedAt}</span>
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    Creator: {item.createdBy?.email || 'Workspace Creator'}
                  </p>
                </div>

                <Link
                  href={`/dashboard/certificates/${encodeURIComponent(item.id)}`}
                  className="px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <Award className="w-4 h-4" />
                  <span>Open Certificate</span>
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
