'use client';

import { useState } from 'react';
import Link from 'next/link';
import posthog from 'posthog-js';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, Play, Landmark, HeartPulse, Cloud } from 'lucide-react';
import { SampleReview } from './SampleReview';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const INDUSTRY_BADGES = [
  { label: 'Finance', icon: Landmark },
  { label: 'Healthcare', icon: HeartPulse },
  { label: 'SaaS', icon: Cloud },
];

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [sampleTrigger, setSampleTrigger] = useState(0);

  const handleTrySampleReview = () => {
    setSampleTrigger((prev) => prev + 1);
    const el = document.getElementById('sample-review');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
    }
  };

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.08,
        delayChildren: prefersReducedMotion ? 0 : 0.04,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.18 : 0.52,
        ease: EASE_OUT_EXPO,
      },
    },
  };

  return (
    <section className="relative pt-14 pb-12 sm:pt-20 sm:pb-16 overflow-hidden">
      {/* Subtle Glacial Slate Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(155,168,171,0.32),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(37,55,69,0.52),transparent_72%)]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto text-center"
        >
          {/* Outcome-Driven Headline */}
          <motion.h1
            variants={itemVariants}
            className="text-[clamp(2.25rem,4.8vw,4rem)] font-bold tracking-[-0.028em] text-[#06141B] dark:text-[#CCD0CE] font-serif leading-[1.08] [text-wrap:balance]"
          >
            Review every marketing claim before it becomes a compliance risk.
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={itemVariants}
            className="mt-6 text-base sm:text-lg text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed max-w-2xl mx-auto"
          >
            Catch unsupported claims, cite exact brand rules, and turn human corrections into versioned brand intelligence. Set up in 5 minutes.
          </motion.p>

          {/* Primary & Secondary CTAs */}
          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5"
          >
            <Link
              href="/login"
              onClick={() =>
                posthog.capture('hero_cta_clicked', { button: 'start_free_review' })
              }
              className="group w-full sm:w-auto px-6 py-3 h-12 text-sm font-semibold text-white bg-[#E85D3F] hover:bg-[#D44D30] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2"
            >
              <span>Start free review</span>
              <ArrowRight
                aria-hidden="true"
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>

            <button
              type="button"
              onClick={handleTrySampleReview}
              className="w-full sm:w-auto px-6 py-3 h-12 text-sm font-semibold text-[#06141B] dark:text-[#CCD0CE] border border-[#9BA8AB] dark:border-[#253745] bg-white/85 dark:bg-[#11212D] hover:bg-white dark:hover:bg-[#253745] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2"
            >
              <Play aria-hidden="true" className="w-3.5 h-3.5 text-[#E85D3F] fill-current" />
              <span>Try sample review</span>
            </button>
          </motion.div>

          {/* Context under CTA */}
          <motion.p
            variants={itemVariants}
            className="mt-4 text-sm font-medium text-[#4A5C6A] dark:text-[#9BA8AB]"
          >
            No credit card required • Your data stays private
          </motion.p>

          {/* Trust Badges */}
          <motion.div
            variants={itemVariants}
            className="mt-8 pt-6 border-t border-[#CCD0CE]/70 dark:border-[#253745]/80 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7"
          >
            <Link
              href="/trust"
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2"
            >
              <span>🔒 Enterprise-Grade Security</span>
            </Link>
            <span className="text-sm font-semibold text-[#4A5C6A] dark:text-[#9BA8AB]">
              Built for regulated marketing teams
            </span>
            <div className="flex items-center gap-5 sm:gap-6">
              {INDUSTRY_BADGES.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A5C6A]/85 dark:text-[#9BA8AB]/85"
                >
                  <Icon aria-hidden="true" className="w-4 h-4 stroke-[1.8]" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Interactive Sample Review Component */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.2 : 0.55,
            delay: prefersReducedMotion ? 0 : 0.22,
            ease: EASE_OUT_EXPO,
          }}
          className="mt-10 sm:mt-12"
        >
          <SampleReview externalTrigger={sampleTrigger} />
        </motion.div>
      </div>
    </section>
  );
}
