'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck2,
  GitBranch,
  Globe,
  RotateCcw,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { DashboardPreview } from './DashboardPreview';

type TheaterMode = 'playground' | 'sandbox';
type PresetId = 'fintech' | 'healthcare' | 'saas';

interface PresetIssue {
  id: string;
  severity: 'HIGH' | 'MEDIUM';
  ruleCode: string;
  ruleTitle: string;
  evidenceNote: string;
  flaggedPhrase: string;
  explanation: string;
  suggestedFix: string;
  promotedRuleTitle: string;
}

interface ScenarioPreset {
  id: PresetId;
  label: string;
  sourceKind: string;
  sourceTarget: string;
  packName: string;
  baseScore: number;
  shaPreview: string;
  copy: string;
  issues: PresetIssue[];
}

const SCENARIOS: ScenarioPreset[] = [
  {
    id: 'fintech',
    label: 'FinTech Launch',
    sourceKind: 'Live URL Scan',
    sourceTarget: 'apexwealth.io/treasury',
    packName: 'FinTech & SEC Marketing Rulebook',
    baseScore: 62,
    shaPreview: '7f4c9a2e...8b1d',
    copy:
      'Apex Treasury delivers 100% guaranteed 6.4% APY on idle corporate cash with zero market risk. Rated the #1 highest-yield institutional account by 2024 industry benchmarks, our automated sweep keeps liquidity available within seconds.',
    issues: [
      {
        id: 'fin-1',
        severity: 'HIGH',
        ruleCode: 'SEC-206(4) v2',
        ruleTitle: 'Prohibit Absolute Return Guarantees',
        evidenceNote: 'Unverified Claim',
        flaggedPhrase: '100% guaranteed 6.4% APY',
        explanation:
          'Marketing copy cannot guarantee fixed yields or imply risk-free returns without explicit rate-variability disclosures.',
        suggestedFix: 'competitive variable yield (currently 5.10% APY, subject to change)',
        promotedRuleTitle: 'Require variable-yield disclaimer on all treasury APY claims',
      },
      {
        id: 'fin-2',
        severity: 'HIGH',
        ruleCode: 'SEC-206(4) v2',
        ruleTitle: 'Ban Zero-Risk Financial Claims',
        evidenceNote: 'Policy Violation',
        flaggedPhrase: 'zero market risk',
        explanation:
          'Absolute safety claims violate SEC Marketing Rule fairness standards and omit FDIC/SIPC coverage limits.',
        suggestedFix: 'institutional custody with FDIC pass-through coverage up to program limits',
        promotedRuleTitle: 'Replace zero-risk language with explicit custody & coverage limits',
      },
      {
        id: 'fin-3',
        severity: 'MEDIUM',
        ruleCode: 'FV-DRIFT-08',
        ruleTitle: 'Expired Benchmark Citation',
        evidenceNote: 'Fact Vault Expired · 2024-12-31',
        flaggedPhrase: '2024 industry benchmarks',
        explanation:
          'Referenced Fact Vault evidence anchor expired over 12 months ago and requires a refreshed third-party citation before release.',
        suggestedFix: 'Q3 2026 independent treasury liquidity benchmarks',
        promotedRuleTitle: 'Block benchmark citations older than 12 months automatically',
      },
    ],
  },
  {
    id: 'healthcare',
    label: 'Healthcare Claim',
    sourceKind: 'PDF Upload Audit',
    sourceTarget: 'Q4-Patient-Brochure.pdf',
    packName: 'Healthcare & HIPAA Claims Pack',
    baseScore: 58,
    shaPreview: '3d91e0b4...c52a',
    copy:
      'VitalSync Remote Monitoring is clinically proven to cure chronic hypertension in 30 days and guarantees complete HIPAA immunity across every clinic integration without physician oversight.',
    issues: [
      {
        id: 'hc-1',
        severity: 'HIGH',
        ruleCode: 'FDA-CLAIM-01 v3',
        ruleTitle: 'Unsubstantiated Clinical Efficacy',
        evidenceNote: 'No FDA Clearance in Fact Vault',
        flaggedPhrase: 'clinically proven to cure chronic hypertension',
        explanation:
          'Disease-cure language triggers FDA Class II/III substantiation requirements not backed by an active trial anchor.',
        suggestedFix: 'designed to support clinician-guided blood pressure tracking',
        promotedRuleTitle: 'Prohibit curative wording for remote monitoring software copy',
      },
      {
        id: 'hc-2',
        severity: 'HIGH',
        ruleCode: 'HIPAA-04 v1',
        ruleTitle: 'Absolute Compliance Guarantees',
        evidenceNote: 'Policy Violation',
        flaggedPhrase: 'complete HIPAA immunity',
        explanation:
          'Software vendors cannot promise legal immunity; describe audited safeguards and BAA availability instead.',
        suggestedFix: 'HIPAA-eligible architecture backed by signed Business Associate Agreements',
        promotedRuleTitle: 'Standardize HIPAA positioning to BAA-backed eligibility language',
      },
    ],
  },
  {
    id: 'saas',
    label: 'SaaS Security',
    sourceKind: 'Draft Copy Review',
    sourceTarget: 'Enterprise Security One-Pager',
    packName: 'Enterprise B2B & FTC Pack',
    baseScore: 68,
    shaPreview: '9a02f7c1...4e6f',
    copy:
      'CloudLedger provides 100% unbreakable zero-trust encryption and delivers the fastest deployment time in the enterprise industry, cutting compliance costs in half overnight.',
    issues: [
      {
        id: 'saas-1',
        severity: 'HIGH',
        ruleCode: 'BR-009 v2',
        ruleTitle: 'Absolute Security Claims',
        evidenceNote: 'Conflicts with SOC 2 Anchor',
        flaggedPhrase: '100% unbreakable zero-trust encryption',
        explanation:
          'Security copy must avoid absolute breach-proof guarantees and reference audited encryption standards instead.',
        suggestedFix: 'AES-256 encryption and SOC 2 Type II audited access controls',
        promotedRuleTitle: 'Cite AES-256 and SOC 2 Type II instead of unbreakable claims',
      },
      {
        id: 'saas-2',
        severity: 'MEDIUM',
        ruleCode: 'FTC-SUP-14 v1',
        ruleTitle: 'Unsupported Superlative',
        evidenceNote: 'Missing Comparative Evidence',
        flaggedPhrase: 'the fastest deployment time in the enterprise industry',
        explanation:
          'Category-wide superlatives require a verified, current Fact Vault comparative study.',
        suggestedFix: 'rapid enterprise onboarding—typically live within 14 days',
        promotedRuleTitle: 'Require measured onboarding timeframe in place of fastest claims',
      },
    ],
  },
];

export function HeroTheater() {
  const [mode, setMode] = useState<TheaterMode>('playground');
  const [presetId, setPresetId] = useState<PresetId>('fintech');
  const [fixedIds, setFixedIds] = useState<Record<string, boolean>>({});
  const [promotedIds, setPromotedIds] = useState<Record<string, boolean>>({});
  const [selectedIssueId, setSelectedIssueId] = useState<string>(SCENARIOS[0].issues[0].id);
  const [showRedlineDiff, setShowRedlineDiff] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === presetId) ?? SCENARIOS[0],
    [presetId]
  );

  const openIssues = useMemo(
    () => scenario.issues.filter((issue) => !fixedIds[issue.id]),
    [scenario, fixedIds]
  );

  const fixedCount = scenario.issues.length - openIssues.length;

  const brandHealth = useMemo(() => {
    if (scenario.issues.length === 0) return 100;
    const progress = fixedCount / scenario.issues.length;
    return Math.round(scenario.baseScore + (100 - scenario.baseScore) * progress);
  }, [scenario, fixedCount]);

  const triggerScanPulse = () => {
    setIsScanning(true);
    setTimeout(() => setIsScanning(false), 480);
  };

  const handleSelectPreset = (id: PresetId) => {
    setPresetId(id);
    const next = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
    setSelectedIssueId(next.issues[0]?.id ?? '');
    triggerScanPulse();
  };

  const handleApplyFix = (issueId: string) => {
    setFixedIds((prev) => ({ ...prev, [issueId]: true }));
    const remaining = scenario.issues.find(
      (item) => item.id !== issueId && !fixedIds[item.id]
    );
    if (remaining) {
      setSelectedIssueId(remaining.id);
    } else {
      setSelectedIssueId(issueId);
    }
  };

  const handlePromoteRule = (issueId: string) => {
    setPromotedIds((prev) => ({ ...prev, [issueId]: true }));
  };

  const handleResetScenario = () => {
    setFixedIds((prev) => {
      const next = { ...prev };
      scenario.issues.forEach((i) => {
        delete next[i.id];
      });
      return next;
    });
    setPromotedIds((prev) => {
      const next = { ...prev };
      scenario.issues.forEach((i) => {
        delete next[i.id];
      });
      return next;
    });
    setSelectedIssueId(scenario.issues[0]?.id ?? '');
    triggerScanPulse();
  };

  // Render copy with interactive clickable highlights and optional inline redline diff
  const renderedDocument = useMemo(() => {
    type Segment = { text: string; issue?: PresetIssue };
    let segments: Segment[] = [{ text: scenario.copy }];

    for (const issue of scenario.issues) {
      const nextSegments: Segment[] = [];
      for (const seg of segments) {
        if (seg.issue) {
          nextSegments.push(seg);
          continue;
        }
        const idx = seg.text.indexOf(issue.flaggedPhrase);
        if (idx === -1) {
          nextSegments.push(seg);
          continue;
        }
        if (idx > 0) {
          nextSegments.push({ text: seg.text.slice(0, idx) });
        }
        nextSegments.push({ text: issue.flaggedPhrase, issue });
        const after = seg.text.slice(idx + issue.flaggedPhrase.length);
        if (after) {
          nextSegments.push({ text: after });
        }
      }
      segments = nextSegments;
    }

    return segments.map((seg, i) => {
      if (!seg.issue) {
        return <React.Fragment key={i}>{seg.text}</React.Fragment>;
      }
      const issue = seg.issue;
      const isFixed = Boolean(fixedIds[issue.id]);
      const isSelected = selectedIssueId === issue.id;

      if (isFixed) {
        return (
          <button
            key={issue.id}
            type="button"
            onClick={() => setSelectedIssueId(issue.id)}
            className={`inline text-left rounded px-1 py-0.5 transition-colors cursor-pointer ${
              isSelected
                ? 'bg-emerald-500/20 text-brand-forest dark:text-emerald-200 ring-1 ring-emerald-500/40'
                : 'bg-emerald-500/12 text-brand-forest dark:text-emerald-300 hover:bg-emerald-500/20'
            }`}
          >
            {showRedlineDiff && (
              <span className="line-through text-brand-subtle dark:text-[#9BA8AB] mr-1.5 font-normal">
                {issue.flaggedPhrase}
              </span>
            )}
            <span className="font-semibold underline decoration-emerald-600/70 dark:decoration-emerald-400/70 decoration-2 underline-offset-4">
              {issue.suggestedFix}
            </span>
          </button>
        );
      }

      return (
        <button
          key={issue.id}
          type="button"
          onClick={() => setSelectedIssueId(issue.id)}
          className={`inline text-left rounded px-1 py-0.5 border-b-2 transition-colors cursor-pointer ${
            isSelected
              ? 'bg-rose-500/20 border-rose-500 text-[#06141B] dark:text-white font-semibold'
              : 'bg-rose-500/10 border-rose-400/80 text-[#06141B] dark:text-[#CCD0CE] hover:bg-rose-500/20 font-medium'
          }`}
        >
          {issue.flaggedPhrase}
        </button>
      );
    });
  }, [scenario, fixedIds, selectedIssueId, showRedlineDiff]);

  const allResolved = openIssues.length === 0;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Top Theater Control Rail */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Interactive showcase mode"
          className="inline-flex items-center p-1 rounded-xl bg-brand-cream dark:bg-[#11212D] border border-brand-border dark:border-[#253745] self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'playground'}
            onClick={() => setMode('playground')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:outline-none ${
              mode === 'playground'
                ? 'bg-white dark:bg-[#253745] text-brand-ink dark:text-[#CCD0CE] shadow-xs'
                : 'text-brand-muted dark:text-[#9BA8AB] hover:text-brand-ink dark:hover:text-[#CCD0CE]'
            }`}
          >
            Live Audit Playground
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'sandbox'}
            onClick={() => setMode('sandbox')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:outline-none ${
              mode === 'sandbox'
                ? 'bg-white dark:bg-[#253745] text-brand-ink dark:text-[#CCD0CE] shadow-xs'
                : 'text-brand-muted dark:text-[#9BA8AB] hover:text-brand-ink dark:hover:text-[#CCD0CE]'
            }`}
          >
            Full Dashboard Sandbox
          </button>
        </div>

        {/* Scenario Presets (Playground mode) */}
        {mode === 'playground' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="text-xs text-brand-subtle dark:text-[#9BA8AB] mr-1 whitespace-nowrap shrink-0 hidden sm:inline">
              Try a live scenario:
            </span>
            {SCENARIOS.map((item) => {
              const active = item.id === presetId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPreset(item.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none ${
                    active
                      ? 'bg-[#11212D] dark:bg-[#CCD0CE] text-white dark:text-[#06141B] border-[#11212D] dark:border-[#CCD0CE]'
                      : 'bg-white/85 dark:bg-[#11212D] text-[#4A5C6A] dark:text-[#9BA8AB] border-[#CCD0CE] dark:border-[#253745] hover:text-[#06141B] dark:hover:text-[#CCD0CE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Theater Stage */}
      <AnimatePresence mode="wait">
        {mode === 'sandbox' ? (
          <motion.div
            key="sandbox"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <DashboardPreview />
          </motion.div>
        ) : (
          <motion.div
            key="playground"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white dark:bg-[#11212D] rounded-2xl border border-[#CCD0CE] dark:border-[#253745] shadow-[0_28px_70px_-28px_rgba(6,20,27,0.22)] dark:shadow-[0_28px_70px_-28px_rgba(0,0,0,0.65)] overflow-hidden text-left"
          >
            {/* Clean Stage Metadata Header (Zero fake traffic lights, zero pills) */}
            <div className="px-5 sm:px-7 py-3.5 border-b border-[#CCD0CE] dark:border-[#253745] bg-[#E5E9E9]/55 dark:bg-[#06141B]/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5C6A] dark:text-[#9BA8AB]">
                <Globe aria-hidden="true" className="w-3.5 h-3.5 text-[#11212D] dark:text-[#9BA8AB] shrink-0" />
                <span className="font-semibold text-brand-ink dark:text-[#CCD0CE]">
                  {scenario.sourceKind}
                </span>
                <span aria-hidden="true" className="text-brand-border-dark dark:text-[#4A5C6A]">·</span>
                <span className="font-mono text-[11px]">{scenario.sourceTarget}</span>
                <span aria-hidden="true" className="text-brand-border-dark dark:text-[#4A5C6A]">·</span>
                <span>{scenario.packName}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={triggerScanPulse}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-brand-forest dark:text-[#CCD0CE] hover:bg-brand-forest/5 dark:hover:bg-[#253745]/60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ScanLine aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Re-Scan</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetScenario}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-brand-muted dark:text-[#9BA8AB] hover:text-brand-ink dark:hover:text-[#CCD0CE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Split Theater Grid: 7 cols Document Redline Canvas | 5 cols Causal Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-brand-border dark:divide-[#253745]">
              {/* Left 7 Cols: Interactive Copy & Inline Redline Surface */}
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
                {/* Compositor-only scan beam animation */}
                <AnimatePresence>
                  {isScanning && (
                    <motion.div
                      initial={{ opacity: 0, y: '-10%' }}
                      animate={{ opacity: 1, y: '105%' }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: 'easeInOut' }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-sky-400/15 to-transparent border-b border-sky-400/40 z-20"
                    />
                  )}
                </AnimatePresence>

                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs font-medium text-brand-muted dark:text-[#9BA8AB]">
                      Click any highlighted claim to inspect its rule citation and Fact Vault proof
                    </div>
                    {fixedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowRedlineDiff((v) => !v)}
                        className="text-xs font-semibold text-brand-forest dark:text-[#CCD0CE] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {showRedlineDiff ? 'Hide Redline Diff' : 'Show Redline Diff'}
                      </button>
                    )}
                  </div>

                  {/* Readable Editorial Copy Surface */}
                  <div className="py-5 px-5 sm:px-6 rounded-xl bg-brand-ivory-light dark:bg-[#06141B] border border-brand-border/90 dark:border-[#253745]">
                    <p className="text-base sm:text-[18px] leading-[1.75] text-brand-ink dark:text-[#CCD0CE] font-normal">
                      {renderedDocument}
                    </p>
                  </div>

                  {/* Legend & Guidance */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#4A5C6A] dark:text-[#9BA8AB]">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-0.5 bg-rose-500 inline-block" aria-hidden="true" />
                      <span>Policy or evidence flag</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-0.5 bg-emerald-600 dark:bg-emerald-400 inline-block" aria-hidden="true" />
                      <span>Applied compliant rewrite</span>
                    </span>
                  </div>
                </div>

                {/* Bottom Action / Certificate Readiness Bar */}
                <div className="mt-8 pt-5 border-t border-brand-border dark:border-[#253745] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {allResolved ? (
                    <>
                      <div className="flex items-start gap-2.5">
                        <ShieldCheck aria-hidden="true" className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-sm font-semibold text-brand-ink dark:text-[#CCD0CE]">
                            Zero open violations · Ready for Compliance Sign-Off
                          </div>
                          <div className="text-xs text-brand-muted dark:text-[#9BA8AB] font-mono tabular-nums mt-0.5">
                            Certificate Hash SHA-256: {scenario.shaPreview}
                          </div>
                        </div>
                      </div>
                      <Link
                        href="/login"
                        className="px-4 py-2.5 rounded-lg bg-[#11212D] hover:bg-[#253745] dark:bg-[#CCD0CE] dark:text-[#06141B] dark:hover:bg-white text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <span>Scan Your Own Copy</span>
                        <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                      </Link>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 text-xs text-[#4A5C6A] dark:text-[#9BA8AB]">
                        <FileCheck2 aria-hidden="true" className="w-4 h-4 text-[#11212D] dark:text-[#CCD0CE] shrink-0" />
                        <span>
                          Apply all <strong className="text-[#06141B] dark:text-[#CCD0CE] tabular-nums">{openIssues.length}</strong> remaining{' '}
                          {openIssues.length === 1 ? 'fix' : 'fixes'} on the right to preview sign-off readiness.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next: Record<string, boolean> = { ...fixedIds };
                          scenario.issues.forEach((i) => {
                            next[i.id] = true;
                          });
                          setFixedIds(next);
                        }}
                        className="text-xs font-semibold text-[#11212D] dark:text-[#CCD0CE] hover:underline whitespace-nowrap shrink-0 cursor-pointer text-left sm:text-right"
                      >
                        Apply all compliant fixes →
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Right 5 Cols: Live Brand Health & Causal Rule Citations */}
              <div className="lg:col-span-5 flex flex-col">
                {/* Brand Health Header */}
                <div className="px-6 py-5 border-b border-brand-border dark:border-[#253745] bg-brand-ivory-light/60 dark:bg-[#06141B]/50">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium text-brand-muted dark:text-[#9BA8AB]">
                        Brand Health Index
                      </div>
                      <div className="flex items-baseline gap-2.5 mt-1">
                        <span className="text-3xl font-bold font-serif tabular-nums text-brand-ink dark:text-[#CCD0CE]">
                          {brandHealth}%
                        </span>
                        <span
                          className={`text-xs font-semibold inline-flex items-center gap-1 ${
                            allResolved
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {allResolved ? (
                            <>
                              <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                              <span>Compliant</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle aria-hidden="true" className="w-3.5 h-3.5" />
                              <span className="tabular-nums">
                                {openIssues.length} {openIssues.length === 1 ? 'Flag' : 'Flags'} Open
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="text-right text-xs text-[#4A5C6A] dark:text-[#9BA8AB] tabular-nums">
                      <div>
                        <span className="font-semibold text-[#06141B] dark:text-[#CCD0CE]">{fixedCount}</span> / {scenario.issues.length} resolved
                      </div>
                    </div>
                  </div>

                  {/* Progress Track */}
                  <div className="mt-3.5 h-1.5 w-full rounded-full bg-[#CCD0CE] dark:bg-[#253745] overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ width: `${brandHealth}%` }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${
                        allResolved ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-[#253745] dark:bg-[#9BA8AB]'
                      }`}
                    />
                  </div>
                </div>

                {/* Causal Citations List (Hairline dividers, zero card-inside-card) */}
                <div className="divide-y divide-[#CCD0CE] dark:divide-[#253745] flex-1">
                  {scenario.issues.map((issue) => {
                    const isFixed = Boolean(fixedIds[issue.id]);
                    const isPromoted = Boolean(promotedIds[issue.id]);
                    const isSelected = selectedIssueId === issue.id;

                    return (
                      <div
                        key={issue.id}
                        onClick={() => setSelectedIssueId(issue.id)}
                        className={`px-6 py-4 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#E5E9E9]/70 dark:bg-[#253745]/40'
                            : 'hover:bg-[#E5E9E9]/40 dark:hover:bg-[#253745]/20'
                        }`}
                      >
                        {/* Clean Unboxed Metadata Line (No Pills) */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono">
                          <span
                            className={`font-semibold ${
                              isFixed
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : issue.severity === 'HIGH'
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {isFixed ? 'RESOLVED' : `${issue.severity} RISK`}
                          </span>
                          <span aria-hidden="true" className="text-[#9BA8AB] dark:text-[#4A5C6A]">·</span>
                          <span className="text-[#11212D] dark:text-[#CCD0CE] font-semibold">
                            {issue.ruleCode}
                          </span>
                          <span aria-hidden="true" className="text-[#9BA8AB] dark:text-[#4A5C6A]">·</span>
                          <span className="text-[#4A5C6A] dark:text-[#9BA8AB]">
                            {issue.evidenceNote}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-sm font-semibold text-[#06141B] dark:text-[#CCD0CE]">
                          {issue.ruleTitle}
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-[#4A5C6A] dark:text-[#9BA8AB]">
                          {issue.explanation}
                        </p>

                        {/* Action Area */}
                        <div className="mt-3 flex flex-wrap items-center gap-2.5">
                          {!isFixed ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApplyFix(issue.id);
                              }}
                              className="px-3.5 py-2 rounded-lg bg-[#11212D] hover:bg-[#253745] dark:bg-[#CCD0CE] dark:text-[#06141B] dark:hover:bg-white text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none"
                            >
                              <Check aria-hidden="true" className="w-3.5 h-3.5" />
                              <span>Apply Compliant Fix</span>
                            </button>
                          ) : !isPromoted ? (
                            <>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                                <span>Fix applied</span>
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePromoteRule(issue.id);
                                }}
                                className="px-3 py-1.5 rounded-lg border border-[#9BA8AB] dark:border-[#253745] bg-white dark:bg-[#06141B] hover:border-[#11212D] dark:hover:border-[#4A5C6A] text-xs font-semibold text-[#06141B] dark:text-[#CCD0CE] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none"
                              >
                                <GitBranch aria-hidden="true" className="w-3.5 h-3.5 text-[#253745] dark:text-[#9BA8AB]" />
                                <span>Promote to Rule v2</span>
                              </button>
                            </>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#11212D] dark:text-emerald-400">
                              <GitBranch aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                              <span>Codified into Workspace Rulebook v2</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
