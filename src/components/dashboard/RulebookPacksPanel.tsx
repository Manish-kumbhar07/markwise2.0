'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  INDUSTRY_RULEBOOK_PACKS,
  type RulebookPack,
} from '@/lib/rulebook-packs';
import type { RuleItem } from '@/components/dashboard/RuleList';
import {
  ShieldCheck,
  Landmark,
  HeartPulse,
  Lock,
  Leaf,
  CheckCircle2,
  Download,
  Eye,
  X,
  Loader2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Scale,
  Check,
} from 'lucide-react';

interface RulebookPacksPanelProps {
  existingRules: RuleItem[];
  onPackInstalled: (installedRules: RuleItem[], packName: string, skippedCount: number) => void;
}

function PackIcon({ packId, className }: { packId: string; className?: string }) {
  switch (packId) {
    case 'fintech-ftc':
      return <Landmark className={className} />;
    case 'healthcare-hipaa-fda':
      return <HeartPulse className={className} />;
    case 'saas-security-trust':
      return <Lock className={className} />;
    case 'sustainability-esg':
    default:
      return <Leaf className={className} />;
  }
}

function getAccentClasses(accent: RulebookPack['accent']) {
  switch (accent) {
    case 'coral':
      return {
        iconBox: 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25',
        badge: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
      };
    case 'blue':
      return {
        iconBox: 'bg-blue-500/12 text-blue-700 dark:text-blue-400 border-blue-500/25',
        badge: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
      };
    case 'amber':
      return {
        iconBox: 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25',
        badge: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
      };
    case 'emerald':
    default:
      return {
        iconBox: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
        badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
      };
  }
}

function getSeverityBadge(sev: string) {
  switch (sev.toUpperCase()) {
    case 'HIGH':
      return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20';
    case 'MEDIUM':
      return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    default:
      return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
  }
}

export function RulebookPacksPanel({
  existingRules,
  onPackInstalled,
}: RulebookPacksPanelProps) {
  const [installingPackId, setInstallingPackId] = useState<string | null>(null);
  const [previewPack, setPreviewPack] = useState<RulebookPack | null>(null);
  const [selectedRuleKeys, setSelectedRuleKeys] = useState<Record<string, boolean>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recentInstall, setRecentInstall] = useState<{
    packName: string;
    addedCount: number;
    skippedCount: number;
  } | null>(null);

  const existingTitleSet = useMemo(() => {
    return new Set(existingRules.map((r) => r.title.trim().toLowerCase()));
  }, [existingRules]);

  const openPreview = (pack: RulebookPack) => {
    const initialSelection: Record<string, boolean> = {};
    for (const r of pack.rules) {
      initialSelection[r.key] = !existingTitleSet.has(r.title.trim().toLowerCase());
    }
    setSelectedRuleKeys(initialSelection);
    setErrorMessage(null);
    setPreviewPack(pack);
  };

  const toggleRuleKey = (key: string) => {
    setSelectedRuleKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const installPack = async (pack: RulebookPack, ruleKeys?: string[]) => {
    setErrorMessage(null);
    setInstallingPackId(pack.id);

    try {
      const res = await fetch('/api/rules/install-pack', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          packId: pack.id,
          ruleKeys,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not install rulebook pack.');
      }

      const installed: RuleItem[] = Array.isArray(data.installedRules)
        ? data.installedRules
        : [];
      const skipped = typeof data.skippedCount === 'number' ? data.skippedCount : 0;

      onPackInstalled(installed, pack.name, skipped);
      setRecentInstall({
        packName: pack.name,
        addedCount: installed.length,
        skippedCount: skipped,
      });
      setPreviewPack(null);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to install compliance rulebook pack.'
      );
    } finally {
      setInstallingPackId(null);
    }
  };

  const previewSelectedCount = previewPack
    ? previewPack.rules.filter(
        (r) =>
          selectedRuleKeys[r.key] && !existingTitleSet.has(r.title.trim().toLowerCase())
      ).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="p-5 rounded-3xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-[var(--text)]">
                Opt-In Industry Compliance Rulebook Packs
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                1-Click Install
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 max-w-2xl">
              Bootstrap your workspace with curated regulatory policies (FTC, HIPAA/FDA, SOC 2/ISO, EU Green Claims). Nothing is pre-loaded without your approval—preview any pack, customize individual rules, or install all in one click.
            </p>
          </div>
        </div>
      </div>

      {/* Feedback Banners */}
      {recentInstall && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>{recentInstall.packName}</strong>:{' '}
              {recentInstall.addedCount > 0
                ? `${recentInstall.addedCount} versioned rule${
                    recentInstall.addedCount === 1 ? '' : 's'
                  } installed and active immediately.`
                : 'All selected rules were already active in your workspace.'}
              {recentInstall.skippedCount > 0 && recentInstall.addedCount > 0
                ? ` (${recentInstall.skippedCount} duplicate${
                    recentInstall.skippedCount === 1 ? '' : 's'
                  } skipped.)`
                : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/dashboard/review"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] text-[11px] font-bold hover:bg-[#256B4C] dark:hover:bg-[#48B07E]"
            >
              <Sparkles className="w-3 h-3" />
              <span>Test on a Draft</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => setRecentInstall(null)}
              className="p-1.5 rounded-lg text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/10 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-[11px] font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Pack Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {INDUSTRY_RULEBOOK_PACKS.map((pack) => {
          const accent = getAccentClasses(pack.accent);
          const installedCount = pack.rules.filter((r) =>
            existingTitleSet.has(r.title.trim().toLowerCase())
          ).length;
          const remainingCount = pack.rules.length - installedCount;
          const isFullyInstalled = remainingCount === 0;
          const highCount = pack.rules.filter((r) => r.severity === 'HIGH').length;
          const isInstalling = installingPackId === pack.id;

          return (
            <div
              key={pack.id}
              className={`p-6 rounded-3xl border shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-5 ${
                isFullyInstalled
                  ? 'bg-emerald-500/5 border-emerald-500/25'
                  : 'bg-[var(--card)] border-[var(--border)]'
              }`}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${accent.iconBox}`}
                    >
                      <PackIcon packId={pack.id} className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        {pack.industry}
                      </span>
                      <h3 className="text-base font-bold text-[var(--text)] font-serif leading-snug">
                        {pack.name}
                      </h3>
                    </div>
                  </div>

                  {isFullyInstalled ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      Active ({pack.rules.length}/{pack.rules.length})
                    </span>
                  ) : installedCount > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25 shrink-0">
                      {installedCount}/{pack.rules.length} Installed
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[var(--background)] border border-[var(--border)] text-[var(--text-muted)] shrink-0">
                      {pack.rules.length} Rules
                    </span>
                  )}
                </div>

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {pack.description}
                </p>

                {/* Regulatory Framework Tags */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {pack.frameworks.map((fw) => (
                    <span
                      key={fw}
                      className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${accent.badge}`}
                    >
                      {fw}
                    </span>
                  ))}
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-[var(--background)] border border-[var(--border)] text-[var(--text-muted)]">
                    {highCount} HIGH · {pack.rules.length - highCount} MED
                  </span>
                </div>

                {/* Rule Checklist Preview */}
                <div className="rounded-2xl p-3.5 bg-[var(--background)] border border-[var(--border)] space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Included Policies
                  </div>
                  <ul className="space-y-1.5">
                    {pack.rules.map((r) => {
                      const alreadyActive = existingTitleSet.has(
                        r.title.trim().toLowerCase()
                      );
                      return (
                        <li
                          key={r.key}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {alreadyActive ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <ShieldCheck className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                            )}
                            <span
                              className={`truncate ${
                                alreadyActive
                                  ? 'text-emerald-800 dark:text-emerald-300 font-medium'
                                  : 'text-[var(--text)]'
                              }`}
                            >
                              {r.title}
                            </span>
                          </div>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border shrink-0 ${getSeverityBadge(
                              r.severity
                            )}`}
                          >
                            {r.severity}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => openPreview(pack)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--card)] text-xs font-semibold text-[var(--text)] transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview &amp; Select</span>
                </button>

                {isFullyInstalled ? (
                  <Link
                    href="/dashboard/review"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25 text-xs font-bold hover:bg-emerald-500/20 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Scan Copy With Pack</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={isInstalling || installingPackId !== null}
                    onClick={() => void installPack(pack)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] hover:bg-[#256B4C] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95 disabled:opacity-60"
                  >
                    {isInstalling ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isInstalling
                        ? 'Installing Pack...'
                        : installedCount > 0
                        ? `Install Remaining (${remainingCount})`
                        : `Install All ${pack.rules.length} Rules`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview & Customize Pack Modal */}
      <AnimatePresence>
        {previewPack && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.16 }}
              className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-[var(--border)] bg-[var(--background)]/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                      getAccentClasses(previewPack.accent).iconBox
                    }`}
                  >
                    <PackIcon packId={previewPack.id} className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text)]">
                      {previewPack.name}
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Select the policies you want to activate in your workspace codex.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewPack(null)}
                  className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--card)] transition-colors cursor-pointer"
                  aria-label="Close pack preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Rules Preview */}
              <div className="p-6 overflow-y-auto space-y-4">
                {previewPack.rules.map((rule) => {
                  const alreadyActive = existingTitleSet.has(
                    rule.title.trim().toLowerCase()
                  );
                  const isChecked = alreadyActive || !!selectedRuleKeys[rule.key];

                  return (
                    <div
                      key={rule.key}
                      onClick={() => {
                        if (!alreadyActive) toggleRuleKey(rule.key);
                      }}
                      className={`p-4 rounded-2xl border transition-all space-y-2.5 ${
                        alreadyActive
                          ? 'bg-emerald-500/5 border-emerald-500/25 opacity-80'
                          : isChecked
                          ? 'bg-[var(--background)] border-[#2E7D5B]/45 dark:border-[#58C48F]/45 cursor-pointer'
                          : 'bg-[var(--background)]/40 border-[var(--border)] opacity-70 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                              alreadyActive
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : isChecked
                                ? 'bg-[#2E7D5B] dark:bg-[#58C48F] border-transparent text-white dark:text-[#07130E]'
                                : 'border-[var(--border)] bg-[var(--card)]'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-xs sm:text-sm font-bold text-[var(--text)]">
                                {rule.title}
                              </h4>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border ${getSeverityBadge(
                                  rule.severity
                                )}`}
                              >
                                {rule.severity}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[var(--card)] border border-[var(--border)] text-[var(--text-muted)]">
                                {rule.citation}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--text-muted)] leading-relaxed mt-1">
                              {rule.definition}
                            </p>
                          </div>
                        </div>

                        {alreadyActive && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0">
                            Active
                          </span>
                        )}
                      </div>

                      {/* Violation -> Fix Example */}
                      <div className="ml-7 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-1.5 text-[11px]">
                        <div className="flex items-start gap-2">
                          <span className="font-bold uppercase text-[9px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5">
                            Flags
                          </span>
                          <span className="text-[var(--text-muted)] line-through">
                            &ldquo;{rule.sampleViolation}&rdquo;
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="font-bold uppercase text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5">
                            Guides To
                          </span>
                          <span className="text-[var(--text)] font-medium">
                            &ldquo;{rule.sampleFix}&rdquo;
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--background)]/80 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[var(--text-muted)]">
                  {previewSelectedCount > 0 ? (
                    <>
                      <strong className="text-[var(--text)]">{previewSelectedCount}</strong> new
                      rule{previewSelectedCount === 1 ? '' : 's'} selected for installation (v1.0)
                    </>
                  ) : (
                    'All rules in this pack are already installed or unchecked.'
                  )}
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreviewPack(null)}
                    className="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--background)] cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={previewSelectedCount === 0 || installingPackId !== null}
                    onClick={() => {
                      const chosenKeys = previewPack.rules
                        .filter(
                          (r) =>
                            selectedRuleKeys[r.key] &&
                            !existingTitleSet.has(r.title.trim().toLowerCase())
                        )
                        .map((r) => r.key);
                      void installPack(previewPack, chosenKeys);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] hover:bg-[#256B4C] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    {installingPackId === previewPack.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {installingPackId === previewPack.id
                        ? 'Installing...'
                        : `Install Selected (${previewSelectedCount})`}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
