'use client';

import Link from 'next/link';
import { FileCheck2, BookOpenCheck, History, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';

export function KeyBenefits() {
  return (
    <section
      id="features"
      aria-label="Key Benefits"
      className="scroll-mt-24 py-20 md:py-24 bg-white dark:bg-[#0B1B14] border-y border-[#CFE4D8] dark:border-[#1E382D] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl">
          <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#256B4C] dark:text-[#A7ECC5]">
            Key benefits
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif text-balance">
            Built for teams that can&apos;t afford a compliance miss.
          </h2>
          <p className="mt-3 text-base text-[#52665D] dark:text-[#94ABA0]">
            Replace slow legal email threads and guesswork with cited checks, concrete rewrites, and lasting rule memory.
          </p>
        </div>

        {/* Asymmetric 2 + 1 Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1 (Wide 2-col): Zero unsupported claims with live Before -> After proof */}
          <div className="lg:col-span-2 bg-[#F5F9F4] dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#256B4C] dark:text-[#A7ECC5]">
                  <FileCheck2 aria-hidden="true" className="w-4 h-4" />
                  <span>01 · Claim Substantiation</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-[#52665D] dark:text-[#94ABA0]">
                  &lt; 2s pre-publish scan
                </span>
              </div>
              <h3 className="text-2xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                Zero unsupported claims reach production.
              </h3>
              <p className="text-sm sm:text-base text-[#52665D] dark:text-[#94ABA0] leading-relaxed max-w-xl">
                Automatically catch vague superlatives, unverified benchmarks, and absolute guarantees before copy leaves marketing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white dark:bg-[#07130E] border border-red-200 dark:border-red-500/30 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
                  <AlertTriangle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                  <span>Blocked Draft</span>
                </div>
                <p className="text-sm text-[#1F2D27] dark:text-[#ECF4EF] leading-relaxed">
                  &ldquo;Delivers{' '}
                  <span className="underline decoration-red-500 decoration-wavy underline-offset-4 font-medium">
                    100% unbreakable security
                  </span>{' '}
                  for global banks.&rdquo;
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#07130E] border border-[#2E7D5B]/40 dark:border-[#58C48F]/35 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#256B4C] dark:text-[#A7ECC5]">
                  <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                  <span>Evidence-Anchored Rewrite</span>
                </div>
                <p className="text-sm text-[#1F2D27] dark:text-[#ECF4EF] leading-relaxed">
                  &ldquo;Delivers{' '}
                  <span className="font-semibold text-[#256B4C] dark:text-[#A7ECC5]">
                    SOC 2 Type II audited security controls
                  </span>{' '}
                  for financial teams.&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Card 2 (1-col): Exact rule citations */}
          <div className="bg-[#F5F9F4] dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#256B4C] dark:text-[#A7ECC5]">
                <BookOpenCheck aria-hidden="true" className="w-4 h-4" />
                <span>02 · Deterministic Citations</span>
              </span>
              <h3 className="text-2xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                Exact rule &amp; vault citations.
              </h3>
              <p className="text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                Every flag points to the exact rule version and Fact Vault record—never an opaque black-box score.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-[#07130E] border border-[#CFE4D8] dark:border-[#1E382D] font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-[#52665D] dark:text-[#94ABA0]">
                <span>RULE</span>
                <span className="font-semibold text-[#1F2D27] dark:text-[#ECF4EF]">BR-014 v2</span>
              </div>
              <div className="flex items-center justify-between text-[#52665D] dark:text-[#94ABA0]">
                <span>EVIDENCE</span>
                <span className="font-semibold text-[#256B4C] dark:text-[#A7ECC5]">Vault FV-208</span>
              </div>
              <div className="flex items-center justify-between text-[#52665D] dark:text-[#94ABA0]">
                <span>STATUS</span>
                <span className="font-semibold text-[#2E7D5B] dark:text-[#58C48F]">100% Traceable</span>
              </div>
            </div>
          </div>

          {/* Card 3 (Full-width bottom strip): Versioned brand intelligence */}
          <div className="lg:col-span-3 bg-[#E6F1EB]/70 dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#256B4C] dark:text-[#A7ECC5]">
                <History aria-hidden="true" className="w-4 h-4" />
                <span>03 · Versioned Brand Intelligence</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                Every legal sign-off strengthens future campaigns.
              </h3>
              <p className="text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                When your team edits or approves phrasing, Markwise promotes that preference into a versioned rule update (`v1 → v2`) so repeated policy mistakes disappear.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 shrink-0">
              <div className="text-left">
                <div className="text-3xl font-bold font-serif tabular-nums text-[#1F2D27] dark:text-[#ECF4EF]">
                  v1 &rarr; v2
                </div>
                <div className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                  Automatic rule promotion
                </div>
              </div>

              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Start free review</span>
                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
