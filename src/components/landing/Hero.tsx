'use client';

import Link from 'next/link';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { HeroTheater } from './HeroTheater';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const prefersReducedMotion = useReducedMotion();

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.08,
        delayChildren: prefersReducedMotion ? 0 : 0.04,
      },
    },
  };

  const textEntryVariants: Variants = {
    hidden: prefersReducedMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 14, filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: prefersReducedMotion ? 0.18 : 0.52,
        ease: EASE_OUT_EXPO,
      },
    },
  };

  const headlineLineVariants: Variants = {
    hidden: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: '28%' },
    visible: {
      opacity: 1,
      y: '0%',
      transition: {
        duration: prefersReducedMotion ? 0.18 : 0.58,
        ease: EASE_OUT_EXPO,
      },
    },
  };

  const ctaContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.09,
        delayChildren: prefersReducedMotion ? 0 : 0.22,
      },
    },
  };

  const ctaItemVariants: Variants = {
    hidden: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: prefersReducedMotion ? 0.18 : 0.45,
        ease: EASE_OUT_EXPO,
      },
    },
  };

  return (
    <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-24 overflow-hidden">
      {/* Subtle Glacial Slate Atmospheric Backdrop matching the 6-color palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(155,168,171,0.32),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(37,55,69,0.52),transparent_72%)]"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Centered Editorial Proposition with Staggered Motion Choreography */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto text-center"
        >
          {/* Clean Unboxed Editorial Kicker */}
          <motion.p
            variants={textEntryVariants}
            className="text-xs sm:text-sm font-medium text-[#253745] dark:text-[#9BA8AB] tracking-tight"
          >
            <span>Enterprise AI Brand Governance</span>
            <span aria-hidden="true" className="mx-2 text-[#9BA8AB] dark:text-[#4A5C6A]">·</span>
            <span>Pre-Publish Compliance</span>
          </motion.p>

          {/* Commanding Balanced Display Headline with Masked Entry & Italic Accent Sweep */}
          <h1 className="mt-5 text-[clamp(2.6rem,5.4vw,4.5rem)] font-bold tracking-[-0.028em] text-[#06141B] dark:text-[#CCD0CE] font-serif leading-[1.06] [text-wrap:balance]">
            <span className="inline-block overflow-hidden align-bottom pb-1">
              <motion.span variants={headlineLineVariants} className="inline-block">
                Brand-safe content,
              </motion.span>
            </span>{' '}
            <span className="relative inline-block overflow-hidden align-bottom pb-1">
              <motion.span
                variants={headlineLineVariants}
                className="inline-block italic font-normal text-[#253745] dark:text-white"
              >
                explained.
              </motion.span>
              <motion.span
                aria-hidden="true"
                initial={prefersReducedMotion ? { scaleX: 1, opacity: 0.75 } : { scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 0.75 }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.65,
                  delay: prefersReducedMotion ? 0 : 0.36,
                  ease: EASE_OUT_EXPO,
                }}
                className="pointer-events-none absolute left-0 right-1 bottom-0.5 h-[2px] origin-left bg-[#4A5C6A] dark:bg-[#9BA8AB] rounded-full"
              />
            </span>
          </h1>

          {/* Concrete Value Proposition */}
          <motion.p
            variants={textEntryVariants}
            className="mt-6 text-base sm:text-lg text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed max-w-2xl mx-auto"
          >
            Audit live web pages, PDFs, and marketing drafts against your living brand rules and Fact Vault evidence—turning every human edit into versioned institutional memory.
          </motion.p>

          {/* Main CTA Buttons with Gentle Fade-In & Tactile Spring Hover */}
          <motion.div
            variants={ctaContainerVariants}
            className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3"
          >
            <motion.div
              variants={ctaItemVariants}
              whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className="flex"
            >
              <Link
                href="/login"
                className="group w-full sm:w-auto px-7 py-3.5 text-sm font-semibold text-white bg-[#11212D] hover:bg-[#253745] dark:bg-[#CCD0CE] dark:text-[#06141B] dark:hover:bg-white rounded-xl transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 min-h-[46px] shadow-[0_12px_28px_-12px_rgba(6,20,27,0.55)] focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none"
              >
                <span>Launch Free Workspace</span>
                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
            </motion.div>

            <motion.div
              variants={ctaItemVariants}
              whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className="flex"
            >
              <Link
                href="/docs"
                className="w-full sm:w-auto px-6 py-3.5 text-sm font-semibold text-[#06141B] dark:text-[#CCD0CE] border border-[#9BA8AB] dark:border-[#253745] bg-white/85 dark:bg-[#11212D] hover:bg-white dark:hover:bg-[#253745] rounded-xl transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 min-h-[46px] focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none"
              >
                <BookOpen aria-hidden="true" className="w-4 h-4 text-[#253745] dark:text-[#9BA8AB]" />
                <span>Read Architecture Docs</span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Unboxed Audience & Capabilities Line */}
          <motion.p
            variants={textEntryVariants}
            className="mt-7 text-xs text-[#4A5C6A] dark:text-[#9BA8AB]"
          >
            <span>Built for regulated teams in Finance, Healthcare, and Enterprise SaaS</span>
            <span aria-hidden="true" className="mx-2 text-[#9BA8AB] dark:text-[#4A5C6A]">·</span>
            <span>Live URL, PDF &amp; DOCX Audits</span>
          </motion.p>
        </motion.div>

        {/* Full-Width Interactive Compliance Theater with Refined Elevation Entrance */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 22, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0.2 : 0.62,
            delay: prefersReducedMotion ? 0 : 0.28,
            ease: EASE_OUT_EXPO,
          }}
          className="mt-12 sm:mt-14"
        >
          <HeroTheater />
        </motion.div>
      </div>
    </section>
  );
}
