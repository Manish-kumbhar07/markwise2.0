'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ApprovalContentItem,
  applyAllOpenFixes,
  approveContent,
  rejectContent,
} from '@/app/actions/approvals';
import { RedlineDiffViewer } from '@/components/dashboard/RedlineDiffViewer';
import { CertificateModal } from '@/components/dashboard/CertificateModal';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  ShieldCheck,
  XCircle,
  User,
  Building2,
  X,
  ExternalLink,
  Award,
  History,
  Inbox,
  Fingerprint,
  MessageSquare,
} from 'lucide-react';

interface ApprovalsViewProps {
  initialQueue: ApprovalContentItem[];
  initialHistory: ApprovalContentItem[];
  workspaceName: string;
  reviewerEmail: string;
}

interface ToastState {
  id: string;
  type: 'APPROVED' | 'REJECTED' | 'FIXED';
  title: string;
  message: string;
  certificateItem?: ApprovalContentItem;
}

export function ApprovalsView({
  initialQueue,
  initialHistory,
  workspaceName,
  reviewerEmail,
}: ApprovalsViewProps) {
  const router = useRouter();
  const [queue, setQueue] = useState<ApprovalContentItem[]>(initialQueue);
  const [history, setHistory] = useState<ApprovalContentItem[]>(initialHistory);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'HISTORY'>('PENDING');
  const [filter, setFilter] = useState<'ALL' | 'HIGH' | 'LOW'>('ALL');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isPending, startTransition] = useTransition();
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [certificateItem, setCertificateItem] = useState<ApprovalContentItem | null>(null);

  const filteredQueue = queue.filter((item) => {
    if (filter === 'HIGH') return item.riskLevel === 'HIGH';
    if (filter === 'LOW') return item.riskLevel === 'LOW';
    return true;
  });

  const highRiskCount = queue.filter((i) => i.riskLevel === 'HIGH').length;
  const lowRiskCount = queue.filter((i) => i.riskLevel === 'LOW').length;

  const showToast = (nextToast: ToastState) => {
    setToast(nextToast);
    setTimeout(() => {
      setToast((current) => (current?.id === nextToast.id ? null : current));
    }, 6500);
  };

  const handleApplyAllFixes = (item: ApprovalContentItem) => {
    setActiveItemId(item.id);
    startTransition(async () => {
      try {
        const updated = await applyAllOpenFixes(item.id);
        setQueue((prev) => prev.map((q) => (q.id === item.id ? updated : q)));
        showToast({
          id: `${Date.now()}-fixed`,
          type: 'FIXED',
          title: 'All Suggested Fixes Applied',
          message: `"${updated.title}" updated to ${updated.complianceScore}% compliance score. Redline diff refreshed.`,
        });
        router.refresh();
      } catch (err) {
        console.error('Failed to apply open fixes:', err);
      } finally {
        setActiveItemId(null);
      }
    });
  };

  const handleApprove = (item: ApprovalContentItem) => {
    setActiveItemId(item.id);
    const note = notesById[item.id] || '';
    startTransition(async () => {
      try {
        const signedItem = await approveContent(item.id, note);
        setQueue((prev) => prev.filter((q) => q.id !== item.id));
        setHistory((prev) => [signedItem, ...prev.filter((h) => h.id !== signedItem.id)]);
        showToast({
          id: `${Date.now()}-approved`,
          type: 'APPROVED',
          title: 'Compliance Sign-Off Certificate Issued',
          message: `"${signedItem.title}" approved (${signedItem.certificateId}). Ready to export as PDF or JSON.`,
          certificateItem: signedItem,
        });
        router.refresh();
      } catch (err) {
        console.error('Failed to approve content:', err);
      } finally {
        setActiveItemId(null);
      }
    });
  };

  const handleReject = (item: ApprovalContentItem) => {
    setActiveItemId(item.id);
    const note = notesById[item.id] || '';
    startTransition(async () => {
      try {
        const rejectedItem = await rejectContent(item.id, note);
        setQueue((prev) => prev.filter((q) => q.id !== item.id));
        setHistory((prev) => [rejectedItem, ...prev.filter((h) => h.id !== rejectedItem.id)]);
        showToast({
          id: `${Date.now()}-rejected`,
          type: 'REJECTED',
          title: 'Revisions Requested & Logged',
          message: `"${rejectedItem.title}" returned with compliance revision notes.`,
          certificateItem: rejectedItem,
        });
        router.refresh();
      } catch (err) {
        console.error('Failed to reject content:', err);
      } finally {
        setActiveItemId(null);
      }
    });
  };

  const displayedItems = activeTab === 'PENDING' ? filteredQueue : history;

  return (
    <div className="space-y-8">
      {/* Floating Status Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed top-6 right-6 z-50 max-w-md w-full shadow-2xl rounded-2xl p-4 border backdrop-blur-xl bg-[var(--card)]/95 text-[var(--text)] border-[var(--border)] print:hidden"
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl mt-0.5 ${
                  toast.type === 'REJECTED'
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                }`}
              >
                {toast.type === 'REJECTED' ? (
                  <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 stroke-[2.2]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold tracking-tight">{toast.title}</h4>
                <p className="text-xs text-[var(--text-muted)] mt-1">{toast.message}</p>
                {toast.certificateItem && (
                  <button
                    type="button"
                    onClick={() => {
                      setCertificateItem(toast.certificateItem || null);
                      setToast(null);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] text-[11px] font-semibold hover:bg-[#256B4C] dark:hover:bg-[#48B07E] transition-colors"
                  >
                    <Award className="w-3.5 h-3.5" />
                    Open Sign-Off Certificate
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text)] p-1 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            Governance Sign-Off &amp; Audit Gate
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Approval Queue</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Inspect side-by-side redline diffs, issue verified compliance certificates, and export PDF or JSON audit bundles.
          </p>
        </div>

        {/* Queue Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--card)] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('PENDING')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'PENDING'
                  ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              Pending Queue ({queue.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('HISTORY')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'HISTORY'
                  ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Signed-Off History ({history.length})
            </button>
          </div>
        </div>
      </div>

      {/* Pending Risk Filter Pills */}
      {activeTab === 'PENDING' && queue.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setFilter('ALL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'ALL'
                  ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-sm'
                  : 'bg-[var(--card)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              All Pending ({queue.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('HIGH')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'HIGH'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-[var(--card)] border border-[var(--border)] text-[var(--text-muted)] hover:text-rose-500'
              }`}
            >
              High Risk ({highRiskCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('LOW')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'LOW'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-[var(--card)] border border-[var(--border)] text-[var(--text-muted)] hover:text-emerald-500'
              }`}
            >
              Ready to Release ({lowRiskCount})
            </button>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Every approval records a SHA-256 verified Compliance Certificate.
          </p>
        </div>
      )}

      {/* Items List */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {displayedItems.length === 0 ? (
            <motion.div
              key={`empty-${activeTab}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="p-12 text-center rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-4"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                {activeTab === 'PENDING' ? (
                  <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
                ) : (
                  <Award className="w-8 h-8 stroke-[2]" />
                )}
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="text-xl font-bold tracking-tight">
                  {activeTab === 'PENDING' ? 'Queue Cleared!' : 'No Signed-Off Certificates Yet'}
                </h3>
                <p className="text-sm text-[var(--text-muted)] mt-1.5">
                  {activeTab === 'PENDING'
                    ? 'No content pending review in this filter. Run a new draft or live webpage scan in Content Review to populate the queue.'
                    : 'Once you approve or request revisions on a draft, its permanent Compliance Sign-Off Certificate and SHA-256 audit log will appear here.'}
                </p>
              </div>
              <div className="pt-2 flex items-center justify-center gap-3">
                <Link
                  href="/dashboard/review"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] hover:bg-[#256B4C] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-md transition-transform hover:scale-105"
                >
                  <Sparkles className="w-4 h-4" />
                  Scan New Copy or URL
                </Link>
              </div>
            </motion.div>
          ) : (
            displayedItems.map((item) => {
              const isItemBusy = isPending && activeItemId === item.id;
              const isHighRisk = item.riskLevel === 'HIGH';
              const isApproved = item.status === 'APPROVED';
              const isRejected = item.status === 'REJECTED';

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -10 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="rounded-3xl p-6 bg-[var(--card)] border border-[var(--border)] shadow-sm hover:shadow-md transition-shadow space-y-5"
                >
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approved &amp; Certified
                          </span>
                        ) : isRejected ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                            <XCircle className="w-3.5 h-3.5" />
                            Revisions Requested
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                              isHighRisk
                                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                                : item.riskLevel === 'MEDIUM'
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            }`}
                          >
                            {isHighRisk && <AlertTriangle className="w-3.5 h-3.5" />}
                            {!isHighRisk && item.riskLevel === 'LOW' && (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            {item.riskLevel} RISK
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[var(--background)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text)]">
                          Score: {item.complianceScore}%
                        </span>

                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text-muted)] font-medium">
                          <Building2 className="w-3 h-3" />
                          {item.department}
                        </span>

                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <User className="w-3 h-3" />
                          {item.creator}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold tracking-tight text-[var(--text)]">
                        {item.title}
                      </h3>

                      {item.certificateId && (
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <Award className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            {item.certificateId}
                          </span>
                          {item.integrityHash && (
                            <span className="inline-flex items-center gap-1">
                              <Fingerprint className="w-3 h-3 text-[#2E7D5B] dark:text-[#58C48F]" />
                              SHA-256: {item.integrityHash.slice(0, 14)}…
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] self-start bg-[var(--background)] px-3 py-1.5 rounded-xl border border-[var(--border)] shrink-0">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      {isApproved || isRejected
                        ? item.signedOffAt
                          ? new Date(item.signedOffAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            })
                          : 'Logged'
                        : 'Pending Approval'}
                    </div>
                  </div>

                  {/* Interactive Side-by-Side Redline Diff */}
                  <RedlineDiffViewer
                    originalText={item.originalText}
                    currentText={item.bodyText}
                    proposedText={item.proposedText}
                    appliedDiffAvailable={item.appliedDiffAvailable}
                    proposedDiffAvailable={item.proposedDiffAvailable}
                    openIssuesCount={item.openIssuesCount}
                    acceptedIssuesCount={item.acceptedIssuesCount}
                    isBusy={isItemBusy}
                    onApplyAllFixes={
                      activeTab === 'PENDING' && item.openIssuesCount > 0
                        ? () => handleApplyAllFixes(item)
                        : undefined
                    }
                  />

                  {/* Governance Rule Citations & Resolution List */}
                  {item.issues.length > 0 ? (
                    <div className="space-y-2.5 rounded-2xl p-4 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider">
                        <span className="inline-flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          {item.issues.length} Governance Audit{' '}
                          {item.issues.length === 1 ? 'Finding' : 'Findings'}
                        </span>
                        <span className="font-mono text-[11px] font-semibold">
                          {item.acceptedIssuesCount} Resolved • {item.openIssuesCount} Open
                        </span>
                      </div>

                      {item.issues.map((issue) => {
                        const isResolved =
                          issue.status === 'ACCEPTED' || issue.status === 'RULE_CREATED';
                        const isCodified = issue.status === 'RULE_CREATED';
                        return (
                          <div
                            key={issue.id}
                            className="text-xs space-y-1 pt-2 border-t border-amber-500/15 first:border-0 first:pt-0"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-[var(--text)]">
                                  {issue.ruleTitle}
                                  {issue.ruleVersion ? ` v${issue.ruleVersion}` : ''}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-[var(--background)] border border-[var(--border)] text-[10px] font-mono uppercase">
                                  {issue.severity}
                                </span>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                  isResolved
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                }`}
                              >
                                {isCodified
                                  ? 'Fix Applied · Codified Rule'
                                  : isResolved
                                  ? 'Fix Applied'
                                  : 'Open Flag'}
                              </span>
                            </div>
                            <p className="text-[var(--text)]">{issue.explanation}</p>
                            <div className="text-[var(--text-muted)] flex items-start gap-1.5">
                              <span className="font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                                Suggested Fix:
                              </span>
                              <span>{issue.suggestedFix}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-4 h-4 stroke-[2.2] shrink-0" />
                      Zero policy violations detected. Content is verified and ready for sign-off.
                    </div>
                  )}

                  {/* Reviewer Note Input (Pending) or Logged Note (History) */}
                  {activeTab === 'PENDING' ? (
                    <div className="flex items-center gap-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] px-3.5 py-2">
                      <MessageSquare className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                      <input
                        type="text"
                        value={notesById[item.id] || ''}
                        onChange={(e) =>
                          setNotesById((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Add optional compliance sign-off or revision note (printed on the audit certificate)..."
                        className="w-full bg-transparent text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
                        maxLength={600}
                      />
                    </div>
                  ) : (
                    item.reviewerNote && (
                      <div className="rounded-xl p-3 bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text)]">
                          Reviewer Note:{' '}
                        </span>
                        &ldquo;{item.reviewerNote}&rdquo;
                      </div>
                    )
                  )}

                  {/* Actions Bar */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
                    <div className="flex items-center gap-4 flex-wrap">
                      <Link
                        href={`/dashboard/review?contentId=${encodeURIComponent(item.id)}`}
                        className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center gap-1 font-medium transition-colors"
                      >
                        Open in Editor
                        <ExternalLink className="w-3 h-3" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setCertificateItem(item)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        <Award className="w-3.5 h-3.5" />
                        {activeTab === 'PENDING'
                          ? 'Preview / Export Certificate (PDF · JSON)'
                          : 'View & Download Sign-Off Certificate (PDF · JSON)'}
                      </button>
                    </div>

                    {activeTab === 'PENDING' ? (
                      <div className="flex items-center gap-2.5 w-full sm:w-auto">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => handleReject(item)}
                          disabled={isItemBusy}
                          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] text-xs font-semibold hover:bg-[var(--background)] transition-colors text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          Request Revisions
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => handleApprove(item)}
                          disabled={isItemBusy}
                          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-md transition-all disabled:opacity-50"
                        >
                          {isItemBusy ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />
                          )}
                          <span>Approve &amp; Issue Certificate</span>
                        </motion.button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCertificateItem(item)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-sm transition-colors"
                      >
                        <Award className="w-4 h-4" />
                        Open Sign-Off Certificate
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Formal Sign-Off Certificate Modal */}
      <CertificateModal
        item={certificateItem}
        workspaceName={workspaceName}
        reviewerEmail={reviewerEmail}
        onClose={() => setCertificateItem(null)}
      />
    </div>
  );
}
