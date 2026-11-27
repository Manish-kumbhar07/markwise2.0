'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Loader2,
  ShieldAlert,
  Sparkles,
  BookOpen,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

type ReviewState = 'idle' | 'loading' | 'complete';

interface SampleReviewProps {
  externalTrigger?: number;
}

export function SampleReview({ externalTrigger = 0 }: SampleReviewProps) {
  const [status, setStatus] = useState<ReviewState>('idle');
  const [fixApplied, setFixApplied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runReview = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setFixApplied(false);
    setStatus('loading');
    timerRef.current = setTimeout(() => {
      setStatus('complete');
    }, 1500);
  };

  const resetReview = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setFixApplied(false);
    setStatus('idle');
  };

  useEffect(() => {
    if (externalTrigger > 0) {
      runReview();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [externalTrigger]);

  return (
    <div
      id="sample-review"
      className="scroll-mt-24 max-w-3xl mx-auto"
    >
      <div className="bg-white dark:bg-[#11212D] rounded-2xl border border-[#CCD0CE] dark:border-[#253745] shadow-[0_20px_50px_-20px_rgba(6,20,27,0.18)] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] overflow-hidden">
        {/* Card Header */}
        <div className="px-5 py-3.5 bg-[#E5E9E9]/70 dark:bg-[#06141B]/70 border-b border-[#CCD0CE] dark:border-[#253745] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E85D3F]" />
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#253745] dark:text-[#9BA8AB]">
              Interactive Claim Check
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#4A5C6A] dark:text-[#9BA8AB]">
            Draft #042 · Product Hero
          </span>
        </div>

        {/* Draft Body */}
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-[#4A5C6A] dark:text-[#9BA8AB] block">
                Marketing Draft
              </span>
              <p className="text-base sm:text-lg font-medium text-[#06141B] dark:text-[#CCD0CE] leading-relaxed">
                {fixApplied ? (
                  <span className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>&ldquo;Designed for high-speed performance.&rdquo;</span>
                  </span>
                ) : (
                  <>
                    &ldquo;Our platform{' '}
                    <span
                      className={
                        status === 'complete'
                          ? 'bg-red-500/15 text-red-700 dark:text-red-300 underline decoration-red-500 decoration-wavy underline-offset-4 px-1 rounded'
                          : ''
                      }
                    >
                      guarantees the fastest
                    </span>{' '}
                    results.&rdquo;
                  </>
                )}
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {status === 'complete' ? (
                <button
                  type="button"
                  onClick={resetReview}
                  className="px-4 py-2.5 text-xs font-semibold text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-white border border-[#CCD0CE] dark:border-[#253745] rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={runReview}
                disabled={status === 'loading'}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#11212D] hover:bg-[#253745] dark:bg-[#CCD0CE] dark:text-[#06141B] dark:hover:bg-white disabled:opacity-70 rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer shadow-xs"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Checking rules...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Run Review</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Animated Review Output */}
          <AnimatePresence mode="wait">
            {status === 'loading' && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="rounded-xl border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4] dark:bg-[#06141B] p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#11212D]/10 dark:bg-[#253745] flex items-center justify-center">
                    <Loader2 className="w-4 h-4 text-[#11212D] dark:text-[#CCD0CE] animate-spin" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#06141B] dark:text-[#CCD0CE]">
                      Evaluating against active Brand Rules &amp; Fact Vault...
                    </p>
                    <p className="text-[11px] text-[#4A5C6A] dark:text-[#9BA8AB]">
                      Checking superlatives, performance guarantees, and cited benchmarks
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {status === 'complete' && (
              <motion.div
                key="issue-card"
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/20 p-5 space-y-4 text-left"
              >
                {/* Issue Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-600 text-white">
                      <ShieldAlert className="w-3 h-3" />
                      HIGH
                    </span>
                    <span className="text-sm font-bold text-[#06141B] dark:text-white">
                      Unsupported performance claim
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-white dark:bg-[#06141B] text-[#11212D] dark:text-[#CCD0CE] border border-[#CCD0CE] dark:border-[#253745]">
                    <BookOpen className="w-3 h-3 text-[#E85D3F]" />
                    RULE: BR-014 v1
                  </span>
                </div>

                {/* WHY + SUGGESTED FIX */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white/90 dark:bg-[#06141B]/80 border border-[#CCD0CE]/80 dark:border-[#253745] p-3.5 space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-700 dark:text-red-400 block">
                      WHY
                    </span>
                    <p className="text-xs text-[#253745] dark:text-[#CCD0CE] leading-relaxed">
                      &ldquo;Guarantees the fastest&rdquo; is an unverified superlative with no approved benchmark in your Fact Vault.
                    </p>
                  </div>

                  <div className="rounded-lg bg-white/90 dark:bg-[#06141B]/80 border border-emerald-200 dark:border-emerald-900/50 p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        SUGGESTED FIX
                      </span>
                      {!fixApplied && (
                        <button
                          type="button"
                          onClick={() => setFixApplied(true)}
                          className="text-[11px] font-semibold text-[#E85D3F] hover:text-[#D44D30] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Apply</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[#06141B] dark:text-white leading-relaxed">
                      Designed for high-speed performance
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
