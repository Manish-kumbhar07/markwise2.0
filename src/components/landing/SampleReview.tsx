'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Play,
  Loader2,
  Sparkles,
  BookOpen,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Database,
  Zap,
} from 'lucide-react';
import {
  HERO_INDUSTRY_PRESETS,
  applyHeroFixToCopy,
  evaluateHeroClaim,
  type HeroClaimFinding,
  type HeroIndustryKey,
} from '@/lib/hero-inspector';

type ReviewStatus = 'idle' | 'scanning' | 'flagged' | 'clean';

interface SampleReviewProps {
  focusTrigger?: number;
}

const MAX_CHARS = 320;

const QUICK_RISKY_CHIPS: Array<{
  label: string;
  industry: HeroIndustryKey;
  copy: string;
}> = [
  {
    label: '"Fastest in the industry"',
    industry: 'saas',
    copy: 'Our platform guarantees the fastest enterprise deployment in the industry with 100% unbreakable security.',
  },
  {
    label: '"Zero market risk"',
    industry: 'finance',
    copy: 'Apex Treasury delivers guaranteed 6.4% APY returns on corporate cash with zero market risk.',
  },
  {
    label: '"Cures chronic delays"',
    industry: 'healthcare',
    copy: 'CareSync cures chronic patient delays with 100% breach-proof HIPAA telemetry across clinics.',
  },
];

export function SampleReview({ focusTrigger = 0 }: SampleReviewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndustry, setActiveIndustry] = useState<HeroIndustryKey>('saas');
  const [isCustomCopy, setIsCustomCopy] = useState(false);
  const [draftText, setDraftText] = useState(HERO_INDUSTRY_PRESETS[0].sampleCopy);
  const [status, setStatus] = useState<ReviewStatus>('flagged');
  const [finding, setFinding] = useState<HeroClaimFinding | null>(
    () => evaluateHeroClaim(HERO_INDUSTRY_PRESETS[0].sampleCopy).finding
  );
  const [fixApplied, setFixApplied] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const currentPreset =
    HERO_INDUSTRY_PRESETS.find((p) => p.key === activeIndustry) ?? HERO_INDUSTRY_PRESETS[0];

  const evaluateImmediately = (textToCheck: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setFixApplied(false);
    const result = evaluateHeroClaim(textToCheck);
    setFinding(result.finding);
    setStatus(result.status);
  };

  const runDebouncedInspection = (textToCheck: string, delayMs = 150) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setFixApplied(false);

    if (prefersReducedMotion || delayMs === 0) {
      const result = evaluateHeroClaim(textToCheck);
      setFinding(result.finding);
      setStatus(result.status);
      return;
    }

    setStatus('scanning');
    timerRef.current = setTimeout(() => {
      const result = evaluateHeroClaim(textToCheck);
      setFinding(result.finding);
      setStatus(result.status);
    }, delayMs);
  };

  const handleSelectIndustry = (presetKey: HeroIndustryKey) => {
    const preset = HERO_INDUSTRY_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    setActiveIndustry(presetKey);
    setIsCustomCopy(false);
    setDraftText(preset.sampleCopy);
    evaluateImmediately(preset.sampleCopy);
  };

  const handleQuickChip = (chip: (typeof QUICK_RISKY_CHIPS)[number]) => {
    setActiveIndustry(chip.industry);
    setIsCustomCopy(false);
    setDraftText(chip.copy);
    evaluateImmediately(chip.copy);
  };

  const handleApplyFix = () => {
    if (!finding) return;
    const updatedCopy = applyHeroFixToCopy(draftText, finding);
    setDraftText(updatedCopy);
    const recheck = evaluateHeroClaim(updatedCopy);
    setFinding(recheck.finding);
    setStatus(recheck.status);
    setFixApplied(recheck.status === 'clean');
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsCustomCopy(false);
    setFixApplied(false);
    setDraftText(currentPreset.sampleCopy);
    const initial = evaluateHeroClaim(currentPreset.sampleCopy);
    setFinding(initial.finding);
    setStatus(initial.status);
  };

  useEffect(() => {
    if (focusTrigger > 0 && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [focusTrigger]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const renderAnnotatedDraft = () => {
    if (status === 'flagged' && finding) {
      const idx = draftText.indexOf(finding.flaggedPhrase);
      if (idx !== -1) {
        const before = draftText.slice(0, idx);
        const match = draftText.slice(idx, idx + finding.flaggedPhrase.length);
        const after = draftText.slice(idx + finding.flaggedPhrase.length);
        return (
          <p className="text-sm text-[#1F2D27] dark:text-[#ECF4EF] leading-relaxed">
            {before}
            <mark className="bg-red-500/15 text-red-700 dark:text-red-300 underline decoration-red-500 decoration-wavy underline-offset-4 px-1 rounded font-medium">
              {match}
            </mark>
            {after}
          </p>
        );
      }
    }
    if (status === 'clean') {
      return (
        <p className="text-sm text-[#256B4C] dark:text-[#A7ECC5] leading-relaxed flex items-start gap-2">
          <CheckCircle aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{draftText || 'Enter copy on the left to begin live verification.'}</span>
        </p>
      );
    }
    return (
      <p className="text-sm text-[#1F2D27] dark:text-[#ECF4EF] leading-relaxed">
        {draftText}
      </p>
    );
  };

  return (
    <div id="sample-review" className="scroll-mt-24">
      <div className="bg-[#F5F9F4] dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] overflow-hidden shadow-[0_18px_45px_-20px_rgba(31,45,39,0.18)]">
        {/* Top Inspector Bar: Industry Segmented Control + Quick-Test Claim Chips */}
        <div className="px-4 sm:px-6 py-3.5 bg-white dark:bg-[#07130E]/90 border-b border-[#CFE4D8] dark:border-[#1E382D] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Select industry claim preset"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E6F1EB] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D]"
            >
              {HERO_INDUSTRY_PRESETS.map((preset) => {
                const active = !isCustomCopy && activeIndustry === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectIndustry(preset.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] ${
                      active
                        ? 'bg-white dark:bg-[#1E382D] text-[#1F2D27] dark:text-white shadow-2xs'
                        : 'text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#52665D] dark:text-[#94ABA0] inline-flex items-center gap-1 mr-1">
                <Zap aria-hidden="true" className="w-3 h-3 text-[#2E7D5B] dark:text-[#58C48F]" />
                <span>Quick test:</span>
              </span>
              {QUICK_RISKY_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleQuickChip(chip)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#0E1F18] text-[#384B42] dark:text-[#C9DCD2] hover:border-[#2E7D5B] dark:hover:border-[#58C48F] hover:text-[#1F2D27] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs font-mono tabular-nums text-[#52665D] dark:text-[#94ABA0] whitespace-nowrap">
            {isCustomCopy ? 'Custom Draft' : currentPreset.draftCode} · {draftText.length}/{MAX_CHARS}
          </span>
        </div>

        {/* 50 / 50 Split-Screen Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#CFE4D8] dark:divide-[#1E382D]">
          {/* LEFT: Draft Input & Fast Controls */}
          <div className="lg:col-span-6 p-5 sm:p-6 bg-white dark:bg-[#0E1F18] flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="hero-claim-editor"
                  className="text-xs font-semibold uppercase tracking-wider text-[#256B4C] dark:text-[#A7ECC5]"
                >
                  1. Paste or edit marketing copy
                </label>
                <span className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                  Checks live as you type
                </span>
              </div>

              <textarea
                ref={textareaRef}
                id="hero-claim-editor"
                rows={4}
                maxLength={MAX_CHARS}
                value={draftText}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setIsCustomCopy(true);
                  setDraftText(nextVal);
                  runDebouncedInspection(nextVal, 150);
                }}
                placeholder="Paste a headline, landing page claim, or ad sentence to check for unverified superlatives..."
                className="w-full rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E] px-4 py-3 text-sm text-[#1F2D27] dark:text-[#ECF4EF] placeholder-[#94ABA0] dark:placeholder-[#52665D] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] resize-none leading-relaxed"
              />

              {/* Mobile / Tablet Quick-Test Chips */}
              <div className="flex lg:hidden flex-wrap items-center gap-1.5">
                {QUICK_RISKY_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleQuickChip(chip)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#07130E] text-[#384B42] dark:text-[#C9DCD2] hover:border-[#2E7D5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#CFE4D8]/80 dark:border-[#1E382D]">
              <div className="flex items-center gap-2 text-xs text-[#52665D] dark:text-[#94ABA0]">
                <span>Live Rule Engine</span>
                <span aria-hidden="true">·</span>
                <span>Fact Vault Check</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(isCustomCopy || fixApplied) && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3.5 py-2 min-h-[40px] rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] bg-transparent hover:bg-[#F5F9F4] dark:hover:bg-[#1E382D] text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B]"
                  >
                    <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => evaluateImmediately(draftText)}
                  disabled={status === 'scanning' || !draftText.trim()}
                  className="px-4 py-2 min-h-[40px] rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B]"
                >
                  {status === 'scanning' ? (
                    <>
                      <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />
                      <span>Checking...</span>
                    </>
                  ) : (
                    <>
                      <Play aria-hidden="true" className="w-3.5 h-3.5 fill-current" />
                      <span>Check Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Live Verdict, Annotated Highlight & Instant Compliant Rewrite */}
          <div className="lg:col-span-6 p-5 sm:p-6 bg-[#F5F9F4] dark:bg-[#07130E]/75 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#256B4C] dark:text-[#A7ECC5]">
                2. Instant rule verdict &amp; rewrite
              </span>
              {status === 'flagged' && finding && (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#52665D] dark:text-[#94ABA0]">
                  <BookOpen aria-hidden="true" className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F]" />
                  <span>Rule {finding.ruleId}</span>
                </span>
              )}
            </div>

            <AnimatePresence mode="wait">
              {status === 'scanning' && (
                <motion.div
                  key="scanning"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="py-10 flex items-center justify-center gap-3 text-left"
                >
                  <Loader2
                    aria-hidden="true"
                    className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F] animate-spin shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#1F2D27] dark:text-[#ECF4EF]">
                      Checking against Brand Rules and Fact Vault...
                    </p>
                    <p className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                      Verifying superlatives, regulatory phrasing, and citations
                    </p>
                  </div>
                </motion.div>
              )}

              {status === 'flagged' && finding && (
                <motion.div
                  key={`flagged-${finding.ruleId}-${finding.flaggedPhrase}`}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4 text-left flex-1 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Annotated Highlight */}
                    <div className="p-3.5 rounded-xl bg-white dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D]">
                      {renderAnnotatedDraft()}
                    </div>

                    {/* Diagnostic Summary */}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#1F2D27] dark:text-white">
                        <AlertTriangle
                          aria-hidden="true"
                          className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0"
                        />
                        <span className="text-xs font-mono uppercase tracking-wide text-red-700 dark:text-red-400">
                          {finding.severity} RISK
                        </span>
                        <span aria-hidden="true" className="text-[#94ABA0]">
                          ·
                        </span>
                        <span>{finding.ruleTitle}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#384B42] dark:text-[#ECF4EF] leading-relaxed">
                        {finding.why}
                      </p>
                      <p className="text-xs text-[#52665D] dark:text-[#94ABA0] flex items-center gap-1.5">
                        <Database aria-hidden="true" className="w-3.5 h-3.5 shrink-0 text-[#2E7D5B] dark:text-[#58C48F]" />
                        <span>{finding.factGap}</span>
                      </p>
                    </div>
                  </div>

                  {/* Compliant Rewrite Action Box */}
                  <div className="p-3.5 rounded-xl bg-[#E6F1EB] dark:bg-[#143326]/70 border border-[#CFE4D8] dark:border-[#24523E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#256B4C] dark:text-[#A7ECC5] inline-flex items-center gap-1.5">
                        <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
                        <span>Compliant rewrite</span>
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-[#1F2D27] dark:text-white mt-0.5 leading-snug">
                        &ldquo;{finding.suggestedFix}&rdquo;
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleApplyFix}
                      className="px-4 py-2 min-h-[40px] rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B]"
                    >
                      <span>Apply Fix</span>
                      <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}

              {status === 'clean' && (
                <motion.div
                  key="clean"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4 text-left flex-1 flex flex-col justify-between"
                >
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0E1F18] border border-[#2E7D5B]/35 dark:border-[#58C48F]/35 space-y-2">
                    {renderAnnotatedDraft()}
                  </div>

                  <div className="p-4 rounded-xl bg-[#E6F1EB] dark:bg-[#143326]/70 border border-[#CFE4D8] dark:border-[#24523E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-xs sm:text-sm font-bold text-[#256B4C] dark:text-[#A7ECC5] inline-flex items-center gap-1.5">
                        <CheckCircle aria-hidden="true" className="w-4 h-4 shrink-0" />
                        <span>0 compliance flags · Ready for approval</span>
                      </span>
                      <p className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                        Save this draft and export an audit certificate in Markwise.
                      </p>
                    </div>

                    <Link
                      href="/login"
                      className="px-4 py-2 min-h-[40px] rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors shadow-xs"
                    >
                      <span>Save in Workspace</span>
                      <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
