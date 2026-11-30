import Link from 'next/link';
import { Award, ShieldCheck, ArrowLeft, History, FileCheck2 } from 'lucide-react';
import { requireUserWorkspace } from '@/lib/workspace';
import { generateCertificate } from '@/lib/certificates';
import { PrintCertificateButton } from '@/components/dashboard/PrintCertificateButton';

export const dynamic = 'force-dynamic';

interface CertificatePageProps {
  params: Promise<{ contentId: string }> | { contentId: string };
}

export default async function CertificateDetailPage({ params }: CertificatePageProps) {
  const { workspaceId } = await requireUserWorkspace();
  const { contentId } = await Promise.resolve(params);

  const certificate = await generateCertificate(contentId, workspaceId);

  if (!certificate) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <Award className="w-12 h-12 text-[var(--text-muted)] mx-auto" />
          <h1 className="text-xl font-bold text-[var(--text)] font-serif">
            This content has not been approved yet.
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            A cryptographic Certificate of Brand Compliance is issued once a reviewer formally approves the submission.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/certificates"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] text-sm font-medium text-[var(--text)] hover:bg-[var(--background)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Certificates</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(certificate.approvedAt).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard/certificates"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Certificates</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/dashboard/audit?contentId=${encodeURIComponent(certificate.contentId)}`}
            className="px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-sm font-semibold text-[var(--text)] inline-flex items-center gap-2 transition-colors"
          >
            <History className="w-4 h-4" />
            <span>View Audit Trail</span>
          </Link>
          <PrintCertificateButton />
        </div>
      </div>

      <article className="bg-[var(--card)] border-2 border-[#2E7D5B]/30 dark:border-[#58C48F]/30 rounded-2xl p-8 sm:p-12 shadow-sm space-y-8 print:border print:shadow-none print:p-8">
        <header className="border-b border-[var(--border)] pb-6 flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>{certificate.workspaceName}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text)] font-serif">
              Certificate of Brand Compliance
            </h1>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#2E7D5B]/10 dark:bg-[#58C48F]/10 flex items-center justify-center shrink-0">
            <Award className="w-7 h-7 text-[#2E7D5B] dark:text-[#58C48F]" />
          </div>
        </header>

        <section className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Approved Content
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-2xl font-bold text-[var(--text)] font-serif">
              {certificate.contentTitle}
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--background)] border border-[var(--border)] text-[var(--text-muted)]">
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Version v{certificate.contentVersion}</span>
            </span>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[var(--background)] border border-[var(--border)] rounded-xl p-5">
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">Approved by</div>
            <div className="text-sm font-semibold text-[var(--text)] mt-0.5">
              {certificate.approvedBy.name} ({certificate.approvedBy.role.replace(/_/g, ' ')}) on {formattedDate}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">Created by</div>
            <div className="text-sm font-semibold text-[var(--text)] mt-0.5">
              {certificate.createdBy.name} ({certificate.createdBy.email})
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">Issues resolved</div>
            <div className="text-sm font-semibold text-[var(--text)] mt-0.5">
              {certificate.issuesResolved} ({certificate.issuesRemaining} remaining)
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">Rule version</div>
            <div className="text-sm font-semibold text-[var(--text)] mt-0.5">
              {certificate.ruleVersion}
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Cryptographic Audit Hash (SHA-256)
          </div>
          <div className="p-3.5 rounded-lg bg-[var(--background)] border border-[var(--border)] font-mono text-xs text-[var(--text)] break-all select-all">
            {certificate.auditHash}
          </div>
        </section>

        <footer className="border-t border-[var(--border)] pt-5 text-xs text-[var(--text-muted)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            This certificate is cryptographically hashed and stored in the immutable audit log.
          </span>
          <span className="font-mono">ID: {certificate.contentId}</span>
        </footer>
      </article>
    </div>
  );
}
