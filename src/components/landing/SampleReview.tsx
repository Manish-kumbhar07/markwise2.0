'use client';

import { useEffect, useRef, useState } from 'react';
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

  const runInspection = (textToCheck: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setFixApplied(false);

    const delayMs = prefersReducedMotion ? 0 : 280;
    if (delayMs === 0) {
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
    runInspection(preset.sampleCopy);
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
          <p className="text-sm sm:text-[15px] text-[#06141B] dark:text-[#CCD0CE] leading-relaxed">
            {before}
            <mark className="bg-red-500/15 text-red-700 dark:text-red-300 underline decoration-red-500 decoration-wavy underline-offset-4 px-1 rounded">
              {match}
            </mark>
            {after}
          </p>
        );
      }
    }
    if (status === 'clean') {
      return (
        <p className="text-sm sm:text-[15px] text-emerald-700 dark:text-emerald-300 leading-relaxed flex items-start gap-2">
          <CheckCircle aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{draftText}</span>
        </p>
      );
    }
    return (
      <p className="text-sm sm:text-[15px] text-[#06141B] dark:text-[#CCD0CE] leading-relaxed">
        {draftText}
      </p>
    );
  };

  return (
    <div id="sample-review" className="scroll-mt-24 h-full">
      <div className="h-full bg-white dark:bg-[#11212D] rounded-lg border border-[#CCD0CE] dark:border-[#253745] overflow-hidden flex flex-col">
        {/* Top Inspector Bar with Industry Tabs */}
        <div className="px-4 sm:px-5 py-3 bg-[#E5E9E9]/70 dark:bg-[#06141B]/75 border-b border-[#CCD0CE] dark:border-[#253745] flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Select industry claim preset"
            className="inline-flex items-center gap-1 p-1 rounded-md bg-[#F2F4F4] dark:bg-[#11212D] border border-[#CCD0CE] dark:border-[#253745]"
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
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] ${
                    active
                      ? 'bg-white dark:bg-[#253745] text-[#06141B] dark:text-white shadow-2xs'
                      : 'text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-[#CCD0CE]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-mono tabular-nums text-[#4A5C6A] dark:text-[#9BA8AB] whitespace-nowrap">
            {isCustomCopy ? 'Custom Draft' : currentPreset.draftCode} · {draftText.length}/{MAX_CHARS}
          </span>
        </div>

        {/* Editable Claim Input + Inline Highlight Preview */}
        <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="hero-claim-editor"
                className="text-xs font-semibold uppercase tracking-wider text-[#4A5C6A] dark:text-[#9BA8AB]"
              >
                Test marketing copy
              </label>
              <span className="text-xs text-[#4A5C6A] dark:text-[#9BA8AB]">
                Edit text or switch industry above
              </span>
            </div>

            <textarea
              ref={textareaRef}
              id="hero-claim-editor"
              rows={2}
              maxLength={MAX_CHARS}
              value={draftText}
              onChange={(e) => {
                setIsCustomCopy(true);
                setFixApplied(false);
                setDraftText(e.target.value);
              }}
              placeholder="Paste a headline or product claim to check for unverified superlatives..."
              className="w-full rounded-md border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4]/60 dark:bg-[#06141B] px-3.5 py-2.5 text-sm text-[#06141B] dark:text-[#CCD0CE] placeholder-[#9BA8AB] dark:placeholder-[#4A5C6A] focus:outline-none focus:ring-2 focus:ring-[#E85D3F] resize-none leading-relaxed"
            />
          </div>

          {/* Annotated Scan Preview & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[#4A5C6A] dark:text-[#9BA8AB]">
              <span>Live Rule Engine</span>
              <span aria-hidden="true">·</span>
              <span>Fact Vault Check</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {(isCustomCopy || fixApplied) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3.5 py-2 min-h-[40px] rounded-md border border-[#CCD0CE] dark:border-[#253745] bg-transparent hover:bg-[#F2F4F4] dark:hover:bg-[#253745] text-xs font-semibold text-[#06141B] dark:text-[#CCD0CE] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F]"
                >
                  <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => runInspection(draftText)}
                disabled={status === 'scanning' || !draftText.trim()}
                className="px-4 py-2 min-h-[40px] rounded-md bg-[#11212D] hover:bg-[#253745] dark:bg-[#253745] dark:hover:bg-[#4A5C6A] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F]"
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

          {/* Hairline Divider & Diagnostic Output */}
          <div className="border-t border-[#CCD0CE]/80 dark:border-[#253745] pt-4 flex-1 flex flex-col justify-between gap-4">
            <AnimatePresence mode="wait">
              {status === 'scanning' && (
                <motion.div
                  key="scanning"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="py-4 flex items-center gap-3 text-left"
                >
                  <Loader2
                    aria-hidden="true"
                    className="w-4 h-4 text-[#4A5C6A] dark:text-[#9BA8AB] animate-spin shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#06141B] dark:text-[#CCD0CE]">
                      Checking against Brand Rules and Fact Vault...
                    </p>
                    <p className="text-xs text-[#4A5C6A] dark:text-[#9BA8AB]">
                      Verifying superlatives, regulatory phrasing, and evidence citations
                    </p>
                  </div>
                </motion.div>
              )}

              {status === 'flagged' && finding && (
                <motion.div
                  key={`flagged-${finding.ruleId}-${finding.flaggedPhrase}`}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4 text-left"
                >
                  {/* Annotated Highlight */}
                  <div className="p-3.5 rounded-md bg-[#F2F4F4]/70 dark:bg-[#06141B]/80">
                    {renderAnnotatedDraft()}
                  </div>

                  {/* Diagnostic Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#06141B] dark:text-white">
                      <AlertTriangle
                        aria-hidden="true"
                        className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0"
                      />
                      <span className="text-xs font-mono uppercase tracking-wide text-red-700 dark:text-red-400">
                        {finding.severity} RISK
                      </span>
                      <span aria-hidden="true" className="text-[#9BA8AB]">
                        ·
                      </span>
                      <span>{finding.ruleTitle}</span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#4A5C6A] dark:text-[#9BA8AB]">
                      <BookOpen aria-hidden="true" className="w-3.5 h-3.5 text-[#E85D3F]" />
                      <span>Rule {finding.ruleId}</span>
                    </div>
                  </div>

                  {/* Causal Explanation + Compliant Rewrite */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[#CCD0CE]/60 dark:border-[#253745]/80">
                    <div className="space-y-1.5 pt-2">
                      <span className="text-xs font-semibold text-red-700 dark:text-red-400 block">
                        Why it matters
                      </span>
                      <p className="text-xs sm:text-sm text-[#253745] dark:text-[#CCD0CE] leading-relaxed">
                        {finding.why}
                      </p>
                      <p className="text-xs text-[#4A5C6A] dark:text-[#9BA8AB] flex items-center gap-1.5 pt-0.5">
                        <Database aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                        <span>{finding.factGap}</span>
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 sm:border-l sm:border-[#CCD0CE]/60 sm:dark:border-[#253745]/80 sm:pl-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                          <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
                          <span>Suggested rewrite</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleApplyFix}
                          className="text-xs font-semibold text-[#E85D3F] hover:text-[#D44D30] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F]"
                        >
                          <span>Apply Fix</span>
                          <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm font-medium text-[#06141B] dark:text-white leading-relaxed">
                        &ldquo;{finding.suggestedFix}&rdquo;
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {status === 'clean' && (
                <motion.div
                  key="clean"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3 text-left"
                >
                  <div className="p-3.5 rounded-md bg-emerald-500/10">
                    {renderAnnotatedDraft()}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                    <span className="font-semibold inline-flex items-center gap-1.5">
                      <CheckCircle aria-hidden="true" className="w-4 h-4 shrink-0" />
                      <span>0 compliance flags · Ready for approval sign-off</span>
                    </span>
                    <span className="font-mono text-[#4A5C6A] dark:text-[#9BA8AB]">
                      Verified against active rules
                    </span>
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
