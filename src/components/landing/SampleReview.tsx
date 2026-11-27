'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Loader2,
  Sparkles,
  BookOpen,
  RotateCcw,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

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
    <div id="sample-review" className="scroll-mt-24 max-w-3xl mx-auto">
      <div className="bg-white dark:bg-[#11212D] rounded-lg border border-[#CCD0CE] dark:border-[#253745] shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="px-5 py-3.5 bg-[#E5E9E9]/70 dark:bg-[#06141B]/70 border-b border-[#CCD0CE] dark:border-[#253745] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E85D3F]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#253745] dark:text-[#9BA8AB]">
              Interactive claim check
            </span>
          </div>
          <span className="text-xs font-mono text-[#4A5C6A] dark:text-[#9BA8AB]">
            Draft #042
          </span>
        </div>

        {/* Draft Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <span className="text-sm font-medium text-[#4A5C6A] dark:text-[#9BA8AB] block">
                Marketing draft
              </span>
              <p className="text-base sm:text-lg font-medium text-[#06141B] dark:text-[#CCD0CE] leading-relaxed">
                {fixApplied ? (
                  <span className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle aria-hidden="true" className="w-4 h-4 shrink-0" />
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
                <Button variant="outline" onClick={resetReview}>
                  <RotateCcw aria-hidden="true" className="w-4 h-4" />
                  <span>Reset</span>
                </Button>
              ) : null}

              <Button
                variant="secondary"
                onClick={runReview}
                disabled={status === 'loading'}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                    <span>Checking rules...</span>
                  </>
                ) : (
                  <>
                    <Play aria-hidden="true" className="w-3.5 h-3.5 fill-current" />
                    <span>Run Review</span>
                  </>
                )}
              </Button>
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
                className="rounded-lg border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4] dark:bg-[#06141B] p-4 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-[#11212D]/10 dark:bg-[#253745] flex items-center justify-center">
                  <Loader2 aria-hidden="true" className="w-4 h-4 text-[#11212D] dark:text-[#CCD0CE] animate-spin" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#06141B] dark:text-[#CCD0CE]">
                    Evaluating against active Brand Rules &amp; Fact Vault...
                  </p>
                  <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
                    Checking superlatives, performance guarantees, and cited benchmarks
                  </p>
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
                className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/20 p-5 space-y-4 text-left"
              >
                {/* Issue Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Badge variant="danger">HIGH</Badge>
                    <span className="text-sm font-bold text-[#06141B] dark:text-white">
                      Unsupported performance claim
                    </span>
                  </div>

                  <Badge variant="neutral" showIcon={false} className="font-mono">
                    <BookOpen aria-hidden="true" className="w-3.5 h-3.5 text-[#E85D3F]" />
                    <span>Rule: BR-014 v1</span>
                  </Badge>
                </div>

                {/* Why + Suggested Fix */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white/90 dark:bg-[#06141B]/80 border border-[#CCD0CE]/80 dark:border-[#253745] p-4 space-y-1">
                    <span className="text-sm font-semibold text-red-700 dark:text-red-400 block">
                      Why it matters
                    </span>
                    <p className="text-sm text-[#253745] dark:text-[#CCD0CE] leading-relaxed">
                      &ldquo;Guarantees the fastest&rdquo; is an unverified superlative with no approved benchmark in your Fact Vault.
                    </p>
                  </div>

                  <div className="rounded-lg bg-white/90 dark:bg-[#06141B]/80 border border-emerald-200 dark:border-emerald-900/50 p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
                        <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
                        <span>Suggested fix</span>
                      </span>
                      {!fixApplied && (
                        <button
                          type="button"
                          onClick={() => setFixApplied(true)}
                          className="text-sm font-semibold text-[#E85D3F] hover:text-[#D44D30] inline-flex items-center gap-1 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2"
                        >
                          <span>Apply</span>
                          <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#06141B] dark:text-white leading-relaxed">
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
