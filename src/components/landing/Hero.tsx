'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import posthog from 'posthog-js';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { SampleReview } from './SampleReview';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const OUTCOME_WORDS = ['defensible.', 'evidence-backed.', 'ready to publish.'];

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [outcomeIndex, setOutcomeIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setOutcomeIndex((current) => (current + 1) % OUTCOME_WORDS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const handleFocusTester = () => {
    setFocusTrigger((prev) => prev + 1);
    const el = document.getElementById('sample-review');
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  };

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.07,
        delayChildren: prefersReducedMotion ? 0 : 0.03,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.16 : 0.45,
        ease: EASE_OUT_EXPO,
      },
    },
  };

  return (
    <section className="relative isolate overflow-hidden bg-[#06141B] pt-12 pb-14 text-[#F2F4F4] sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20">
      {/* Evidence-map backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(155,168,171,0.11)_1px,transparent_1px),linear-gradient(90deg,rgba(155,168,171,0.11)_1px,transparent_1px)] [background-size:52px_52px] [mask-image:linear-gradient(to_bottom,black,transparent_82%)]"
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-0 h-[32rem] w-[32rem] rounded-full bg-[#2563EB]/20 blur-3xl"
        animate={prefersReducedMotion ? undefined : { x: [0, 70, 0], y: [0, 42, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-10 h-[26rem] w-[26rem] rounded-full bg-[#16A34A]/15 blur-3xl"
        animate={prefersReducedMotion ? undefined : { x: [0, -55, 0], y: [0, 55, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Narrative Column (5 cols) */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-5 flex flex-col justify-center text-left space-y-6"
          >
            <motion.p
              variants={itemVariants}
              className="text-xs font-mono font-semibold uppercase tracking-widest text-[#92E0B4]"
            >
              Brand Governance Platform
            </motion.p>

            <motion.h1
              variants={itemVariants}
              className="text-[clamp(2.25rem,4vw,3.6rem)] font-bold tracking-[-0.03em] text-white font-serif leading-[1.05] [text-wrap:balance]"
            >
              Make every marketing claim{' '}
              <span className="relative inline-grid overflow-hidden text-[#92E0B4]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={OUTCOME_WORDS[outcomeIndex]}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -20, filter: 'blur(4px)' }}
                    transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
                  >
                    {OUTCOME_WORDS[outcomeIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-base text-[#CCD0CE]/80 leading-relaxed max-w-xl"
            >
              Scan campaign copy against the rules and proof your team trusts. Catch risky claims, explain the reason, and keep every approved rewrite in your rulebook.
            </motion.p>

            {/* Primary CTA + Custom Tester Action */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
            >
              <Link
                href="/login"
                onClick={() =>
                  posthog.capture('hero_cta_clicked', { button: 'start_free_review' })
                }
                className="group px-6 py-3 min-h-[44px] text-sm font-semibold text-[#06141B] bg-[#92E0B4] hover:bg-[#B6F2CE] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92E0B4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#06141B]"
              >
                <span>Start free review</span>
                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>

              <button
                type="button"
                onClick={handleFocusTester}
                className="px-5 py-3 min-h-[44px] text-sm font-semibold text-white border border-white/20 bg-white/5 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92E0B4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#06141B]"
              >
                <SlidersHorizontal aria-hidden="true" className="w-4 h-4 text-[#92E0B4]" />
                <span>Test custom copy</span>
              </button>
            </motion.div>

            {/* Quiet Unboxed Reassurance & Regulated Team Metadata */}
            <motion.div
              variants={itemVariants}
              className="pt-4 border-t border-white/15 space-y-2.5 text-sm text-[#CCD0CE]/75"
            >
              <p className="font-medium">
                No credit card required <span aria-hidden="true">·</span> Set up in 5 minutes{' '}
                <span aria-hidden="true">·</span> Built for your private workspace
              </p>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium">
                <Link
                  href="/trust"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#92E0B4] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92E0B4] rounded"
                >
                  <ShieldCheck aria-hidden="true" className="w-4 h-4 shrink-0" />
                  <span>Private by design</span>
                </Link>
                <span aria-hidden="true">·</span>
                <span>Built for Finance, Healthcare, and SaaS teams</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Interactive Live Claim Inspector Column (7 cols) */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.16 : 0.45,
              delay: prefersReducedMotion ? 0 : 0.12,
              ease: EASE_OUT_EXPO,
            }}
            className="lg:col-span-7 flex flex-col"
          >
            <SampleReview focusTrigger={focusTrigger} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
