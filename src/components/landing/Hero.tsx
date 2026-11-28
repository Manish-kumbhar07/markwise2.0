'use client';

import { useState } from 'react';
import Link from 'next/link';
import posthog from 'posthog-js';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { SampleReview } from './SampleReview';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [focusTrigger, setFocusTrigger] = useState(0);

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
    <section className="relative pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-20 overflow-hidden">
      {/* Subtle Glacial Slate Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(155,168,171,0.28),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(37,55,69,0.5),transparent_72%)]"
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
              className="text-xs font-mono font-semibold uppercase tracking-widest text-[#4A5C6A] dark:text-[#9BA8AB]"
            >
              Brand Governance Platform
            </motion.p>

            <motion.h1
              variants={itemVariants}
              className="text-[clamp(2.25rem,3.8vw,3.5rem)] font-bold tracking-[-0.028em] text-[#06141B] dark:text-[#CCD0CE] font-serif leading-[1.08] [text-wrap:balance]"
            >
              Review every marketing claim before it becomes a compliance risk.
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-base text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed max-w-xl"
            >
              Catch unsupported superlatives, cite exact Brand Rules and Fact Vault evidence, and turn human corrections into versioned brand intelligence.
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
                className="group px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#E85D3F] hover:bg-[#D44D30] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] focus-visible:ring-offset-2"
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
                className="px-5 py-3 min-h-[44px] text-sm font-semibold text-[#06141B] dark:text-[#CCD0CE] border border-[#9BA8AB] dark:border-[#253745] bg-white/85 dark:bg-[#11212D] hover:bg-white dark:hover:bg-[#253745] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] focus-visible:ring-offset-2"
              >
                <SlidersHorizontal aria-hidden="true" className="w-4 h-4 text-[#E85D3F]" />
                <span>Test custom copy</span>
              </button>
            </motion.div>

            {/* Quiet Unboxed Reassurance & Regulated Team Metadata */}
            <motion.div
              variants={itemVariants}
              className="pt-4 border-t border-[#CCD0CE]/70 dark:border-[#253745]/80 space-y-2.5 text-sm text-[#4A5C6A] dark:text-[#9BA8AB]"
            >
              <p className="font-medium">
                No credit card required <span aria-hidden="true">·</span> Set up in 5 minutes{' '}
                <span aria-hidden="true">·</span> Your data stays private
              </p>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium">
                <Link
                  href="/trust"
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] rounded"
                >
                  <ShieldCheck aria-hidden="true" className="w-4 h-4 shrink-0" />
                  <span>Enterprise-Grade Security</span>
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
