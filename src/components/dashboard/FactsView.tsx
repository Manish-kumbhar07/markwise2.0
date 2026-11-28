'use client';

import React, { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createFact, deleteFact, renewFact } from '@/app/actions/facts';
import {
  analyzeEvidenceFreshness,
  type DraftReferenceInput,
  type EnrichedFactItem,
  type FreshnessStatus,
} from '@/lib/evidence-freshness';
import {
  Database,
  ShieldCheck,
  Plus,
  Trash2,
  Calendar,
  Search,
  CheckCircle2,
  X,
  AlertTriangle,
  Clock,
  RefreshCw,
  FileWarning,
  ExternalLink,
  Loader2,
} from 'lucide-react';

interface FactsViewProps {
  initialFacts: EnrichedFactItem[];
  initialDrafts?: DraftReferenceInput[];
}

function getDefaultExpiryDate(monthsAhead = 12): string {
  const date = new Date();
  date.setMonth(date.getMonth() + monthsAhead);
  return date.toISOString().slice(0, 10);
}

function formatDaysLabel(freshness: FreshnessStatus, daysRemaining: number): string {
  if (freshness === 'EXPIRED') {
    const overdue = Math.abs(daysRemaining);
    return overdue <= 1 ? 'Expired today' : `Expired ${overdue}d ago`;
  }
  if (freshness === 'EXPIRING_SOON') {
    return daysRemaining === 0 ? 'Expires today' : `Expires in ${daysRemaining}d`;
  }
  return `Verified · ${daysRemaining}d left`;
}

export function FactsView({ initialFacts, initialDrafts = [] }: FactsViewProps) {
  const router = useRouter();
  const [rawFacts, setRawFacts] = useState(
    initialFacts.map((f) => ({
      id: f.id,
      claim: f.claim,
      evidenceSource: f.evidenceSource,
      expiryDate: f.expiryDate,
      status: f.status,
    }))
  );
  const [search, setSearch] = useState('');
  const [freshnessFilter, setFreshnessFilter] = useState<'ALL' | FreshnessStatus>('ALL');

  // Create Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [claim, setClaim] = useState('');
  const [evidenceSource, setEvidenceSource] = useState('');
  const [expiryDate, setExpiryDate] = useState(() => getDefaultExpiryDate(12));

  // Renew Modal state
  const [renewingFact, setRenewingFact] = useState<EnrichedFactItem | null>(null);
  const [renewEvidenceSource, setRenewEvidenceSource] = useState('');
  const [renewExpiryDate, setRenewExpiryDate] = useState(() => getDefaultExpiryDate(12));
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const summary = useMemo(
    () => analyzeEvidenceFreshness(rawFacts, initialDrafts),
    [rawFacts, initialDrafts]
  );

  const filteredFacts = useMemo(() => {
    const q = search.toLowerCase().trim();
    return summary.enrichedFacts.filter((f) => {
      const matchesSearch =
        !q ||
        f.claim.toLowerCase().includes(q) ||
        f.evidenceSource.toLowerCase().includes(q);
      const matchesFilter =
        freshnessFilter === 'ALL' || f.freshness === freshnessFilter;
      return matchesSearch && matchesFilter;
    });
  }, [summary.enrichedFacts, search, freshnessFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claim.trim() || !evidenceSource.trim()) return;
    setActionError(null);

    startTransition(async () => {
      try {
        const newFact = await createFact({
          claim,
          evidenceSource,
          expiryDate: new Date(expiryDate),
        });
        setRawFacts((prev) => [
          {
            id: newFact.id,
            claim: newFact.claim,
            evidenceSource: newFact.evidenceSource,
            expiryDate: new Date(newFact.expiryDate).toISOString(),
            status: newFact.status,
          },
          ...prev,
        ]);
        setClaim('');
        setEvidenceSource('');
        setExpiryDate(getDefaultExpiryDate(12));
        setIsModalOpen(false);
        setActionBanner('New evidence anchor saved to your Fact Vault.');
        router.refresh();
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to create fact anchor.');
      }
    });
  };

  const openRenewModal = (fact: EnrichedFactItem) => {
    setRenewingFact(fact);
    setRenewEvidenceSource(fact.evidenceSource);
    setRenewExpiryDate(getDefaultExpiryDate(12));
    setActionError(null);
  };

  const handleRenewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewingFact) return;
    setActionError(null);

    const targetId = renewingFact.id;
    const targetClaim = renewingFact.claim;

    startTransition(async () => {
      try {
        const updated = await renewFact(targetId, {
          expiryDate: new Date(renewExpiryDate),
          evidenceSource: renewEvidenceSource,
        });

        setRawFacts((prev) =>
          prev.map((f) =>
            f.id === targetId
              ? {
                  ...f,
                  evidenceSource: updated.evidenceSource,
                  expiryDate: new Date(updated.expiryDate).toISOString(),
                  status: updated.status,
                }
              : f
          )
        );
        setRenewingFact(null);
        setActionBanner(
          `Evidence renewed for "${targetClaim.slice(0, 64)}${
            targetClaim.length > 64 ? '…' : ''
          }". Drift alerts cleared.`
        );
        router.refresh();
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to renew evidence.');
      }
    });
  };

  const handleDelete = (id: string) => {
    setActionError(null);
    startTransition(async () => {
      try {
        await deleteFact(id);
        setRawFacts((prev) => prev.filter((f) => f.id !== id));
        router.refresh();
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to delete fact anchor.');
      }
    });
  };

  const hasAlerts = summary.expiredCount > 0 || summary.expiringSoonCount > 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-3">
            <Database className="w-3.5 h-3.5" />
            Verified Knowledge Base &amp; Freshness Monitor
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight font-serif">
            Fact Vault &amp; Evidence Anchors
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Track audited claims, monitor expiring certifications, and catch evidence drift across saved drafts automatically.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-md transition-all self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Anchor New Fact
        </motion.button>
      </div>

      {/* Freshness & Drift Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setFreshnessFilter('FRESH')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            freshnessFilter === 'FRESH'
              ? 'bg-emerald-500/10 border-emerald-500/40'
              : 'bg-[var(--card)] border-[var(--border)] hover:border-emerald-500/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Fresh &amp; Verified
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[var(--text)]">
            {summary.freshCount}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Valid &gt;30 days remaining
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFreshnessFilter('EXPIRING_SOON')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            freshnessFilter === 'EXPIRING_SOON'
              ? 'bg-amber-500/10 border-amber-500/40'
              : 'bg-[var(--card)] border-[var(--border)] hover:border-amber-500/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Expiring Soon
            </span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[var(--text)]">
            {summary.expiringSoonCount}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Renewal due within 30 days
          </p>
        </button>

        <button
          type="button"
          onClick={() => setFreshnessFilter('EXPIRED')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            freshnessFilter === 'EXPIRED'
              ? 'bg-rose-500/10 border-rose-500/40'
              : 'bg-[var(--card)] border-[var(--border)] hover:border-rose-500/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Expired Evidence
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[var(--text)]">
            {summary.expiredCount}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Blocked in AI compliance scans
          </p>
        </button>

        <div className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Drift Alerts
            </span>
            <FileWarning className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[var(--text)]">
            {summary.driftedDraftsCount}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Draft{summary.driftedDraftsCount === 1 ? '' : 's'} citing stale evidence
          </p>
        </div>
      </div>

      {/* Live Drift & Expiration Alert Banner */}
      {hasAlerts && (
        <div
          className={`p-4 sm:p-5 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            summary.expiredCount > 0
              ? 'bg-rose-500/8 border-rose-500/25'
              : 'bg-amber-500/8 border-amber-500/25'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                summary.expiredCount > 0
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--text)]">
                Automated Evidence Freshness &amp; Drift Alert
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {summary.expiredCount > 0 && (
                  <>
                    <strong className="text-rose-600 dark:text-rose-400">
                      {summary.expiredCount} expired evidence anchor
                      {summary.expiredCount === 1 ? '' : 's'}
                    </strong>
                    {summary.expiringSoonCount > 0 ? ' and ' : ''}
                  </>
                )}
                {summary.expiringSoonCount > 0 && (
                  <strong className="text-amber-700 dark:text-amber-400">
                    {summary.expiringSoonCount} expiring within 30 days
                  </strong>
                )}
                {summary.driftedDraftsCount > 0
                  ? ` — impacting ${summary.driftedDraftsCount} workspace draft${
                      summary.driftedDraftsCount === 1 ? '' : 's'
                    }. Renew evidence below to restore compliance.`
                  : '. Renew before expiration so live marketing copy stays substantiated.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setFreshnessFilter(summary.expiredCount > 0 ? 'EXPIRED' : 'EXPIRING_SOON')
            }
            className="px-4 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs font-bold text-[var(--text)] hover:bg-[var(--background)] transition-colors shrink-0 cursor-pointer"
          >
            Review Stale Items
          </button>
        </div>
      )}

      {actionBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-medium">{actionBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionBanner(null)}
            className="text-[11px] font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {actionError && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-[11px] font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search + Freshness Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search claims or evidence citations..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25 transition-all"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--card)] border border-[var(--border)] overflow-x-auto">
          {(
            [
              { id: 'ALL', label: `All (${summary.totalFacts})` },
              { id: 'FRESH', label: `Fresh (${summary.freshCount})` },
              { id: 'EXPIRING_SOON', label: `Expiring (${summary.expiringSoonCount})` },
              { id: 'EXPIRED', label: `Expired (${summary.expiredCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFreshnessFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                freshnessFilter === tab.id
                  ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Facts Grid */}
      {filteredFacts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <AnimatePresence mode="popLayout">
            {filteredFacts.map((fact) => {
              const isExpired = fact.freshness === 'EXPIRED';
              const isExpiringSoon = fact.freshness === 'EXPIRING_SOON';

              return (
                <motion.div
                  key={fact.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className={`group p-5 rounded-3xl border shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 ${
                    isExpired
                      ? 'bg-rose-500/[0.04] border-rose-500/30'
                      : isExpiringSoon
                      ? 'bg-amber-500/[0.04] border-amber-500/30'
                      : 'bg-[var(--card)] border-[var(--border)]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                          isExpired
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                            : isExpiringSoon
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        {isExpired ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : isExpiringSoon ? (
                          <Clock className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        <span>{formatDaysLabel(fact.freshness, fact.daysRemaining)}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleDelete(fact.id)}
                        className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-rose-500 p-1 rounded-lg transition-all cursor-pointer"
                        title="Remove Fact Anchor"
                        aria-label="Remove Fact Anchor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h3 className="text-sm font-bold tracking-tight text-[var(--text)] leading-snug">
                      &ldquo;{fact.claim}&rdquo;
                    </h3>

                    {/* Evidence Drift Impact Section */}
                    {fact.driftedDrafts.length > 0 && (
                      <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                          <FileWarning className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Evidence Drift Detected in {fact.driftedDrafts.length} Draft
                            {fact.driftedDrafts.length === 1 ? '' : 's'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {fact.driftedDrafts.map((match) => (
                            <Link
                              key={match.draftId}
                              href={`/dashboard/review?contentId=${encodeURIComponent(match.draftId)}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[11px] font-semibold text-[var(--text)] hover:border-amber-500/50 transition-colors"
                              title={`Matched terms: ${match.matchedTerms.join(', ')}`}
                            >
                              <span className="truncate max-w-[180px]">{match.draftTitle}</span>
                              <ExternalLink className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] space-y-2.5">
                    <div className="text-xs text-[var(--text-muted)] flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <span className="font-semibold text-[var(--text)] shrink-0">
                        Evidence:
                      </span>
                      <span className="line-clamp-2">{fact.evidenceSource}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>{isExpired ? 'Expired:' : 'Valid until:'}</span>
                        <span
                          className={`font-semibold ${
                            isExpired
                              ? 'text-rose-600 dark:text-rose-400'
                              : isExpiringSoon
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-[var(--text)]'
                          }`}
                        >
                          {new Date(fact.expiryDate).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openRenewModal(fact)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                          isExpired || isExpiringSoon
                            ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-xs hover:bg-[#256B4C] dark:hover:bg-[#48B07E]'
                            : 'border border-[var(--border)] bg-[var(--background)] text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{isExpired || isExpiringSoon ? 'Renew Evidence' : 'Update'}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="p-12 text-center rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--background)] border border-[var(--border)] text-[var(--text-muted)] flex items-center justify-center mx-auto">
            <Database className="w-6 h-6 stroke-[1.8]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text)] font-serif">
              {freshnessFilter !== 'ALL'
                ? `No ${freshnessFilter.toLowerCase().replace('_', ' ')} evidence anchors`
                : 'No verified facts found'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm mx-auto">
              {search
                ? `No fact anchors matched "${search}".`
                : freshnessFilter !== 'ALL'
                ? 'Switch back to All to inspect your full Fact Vault.'
                : 'Add verified metrics, certifications, or legal proof so Markwise can validate claims and monitor freshness automatically.'}
            </p>
          </div>
          {freshnessFilter !== 'ALL' ? (
            <button
              type="button"
              onClick={() => setFreshnessFilter('ALL')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-semibold text-[var(--text)] cursor-pointer"
            >
              Show All Facts
            </button>
          ) : (
            !search && (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] text-xs font-semibold cursor-pointer hover:bg-[#256B4C] dark:hover:bg-[#48B07E]"
              >
                <Plus className="w-3.5 h-3.5" />
                Anchor First Fact
              </button>
            )
          )}
        </div>
      )}

      {/* Create Fact Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg rounded-3xl p-6 bg-[var(--card)] border border-[var(--border)] shadow-2xl space-y-5 text-[var(--text)]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-lg font-bold tracking-tight">
                    Anchor New Fact
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Verifiable Claim Statement
                  </label>
                  <textarea
                    rows={3}
                    value={claim}
                    onChange={(e) => setClaim(e.target.value)}
                    placeholder="e.g. 99.99% Uptime SLA verified with multi-region failover"
                    required
                    className="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Evidence Source / Audit Attestation
                  </label>
                  <input
                    type="text"
                    value={evidenceSource}
                    onChange={(e) => setEvidenceSource(e.target.value)}
                    placeholder="e.g. SOC 2 Type II Security Report (PwC 2026 Audit)"
                    required
                    className="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Expiration Date
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    required
                    className="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-xs font-semibold hover:bg-[var(--background)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-5 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-md transition-all disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                  >
                    {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isPending ? 'Anchoring...' : 'Save & Anchor'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Renew Evidence Modal */}
      <AnimatePresence>
        {renewingFact && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg rounded-3xl p-6 bg-[var(--card)] border border-[var(--border)] shadow-2xl space-y-5 text-[var(--text)]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-base font-bold tracking-tight">
                    Renew Evidence &amp; Clear Drift Alert
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRenewingFact(null)}
                  className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] font-medium">
                &ldquo;{renewingFact.claim}&rdquo;
              </div>

              <form onSubmit={handleRenewSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Updated Evidence Source / Certification
                  </label>
                  <input
                    type="text"
                    value={renewEvidenceSource}
                    onChange={(e) => setRenewEvidenceSource(e.target.value)}
                    required
                    className="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    New Expiration Date
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setRenewExpiryDate(getDefaultExpiryDate(6))}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[11px] font-semibold hover:border-emerald-500/40 cursor-pointer"
                    >
                      +6 Months
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenewExpiryDate(getDefaultExpiryDate(12))}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[11px] font-semibold hover:border-emerald-500/40 cursor-pointer"
                    >
                      +1 Year
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenewExpiryDate(getDefaultExpiryDate(24))}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[11px] font-semibold hover:border-emerald-500/40 cursor-pointer"
                    >
                      +2 Years
                    </button>
                  </div>
                  <input
                    type="date"
                    value={renewExpiryDate}
                    onChange={(e) => setRenewExpiryDate(e.target.value)}
                    required
                    className="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setRenewingFact(null)}
                    className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold hover:bg-[var(--background)] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-5 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-bold shadow-md transition-all disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                  >
                    {isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    <span>{isPending ? 'Renewing...' : 'Save Renewed Evidence'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
