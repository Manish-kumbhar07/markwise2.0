'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PenTool,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Database,
  AlertTriangle,
  History,
} from 'lucide-react';

const STEPS = [
  {
    id: 'create',
    number: '01',
    title: 'Create your rulebook & Fact Vault',
    shortDesc:
      'Import brand guidelines, regulatory rule packs, and verified claims with citations in under 5 minutes.',
    icon: PenTool,
    artifactLabel: 'Workspace Rulebook · 3 Packs Loaded',
    artifactTitle: 'SaaS & Security Governance Rules',
    items: [
      { code: 'BR-014', label: 'No unverified performance superlatives', tag: 'HIGH' },
      { code: 'SEC-004', label: 'Cite SOC 2 Type II scope instead of absolute claims', tag: 'HIGH' },
      { code: 'FV-208', label: '99.95% uptime anchored to Q4 Reliability Telemetry', tag: 'VERIFIED' },
    ],
  },
  {
    id: 'check',
    number: '02',
    title: 'Check every claim before publish',
    shortDesc:
      'Scan campaign drafts, landing URLs, and PDFs automatically. Every flag points to the exact rule and evidence gap.',
    icon: ShieldCheck,
    artifactLabel: 'Pre-Publish Scan · 1 Risk Detected',
    artifactTitle: 'Q4 Enterprise Launch Hero Draft',
    items: [
      { code: 'FLAG', label: '"guarantees the fastest deployment"', tag: 'HIGH RISK' },
      { code: 'RULE', label: 'Cites BR-014 v2 · No deployment benchmark linked', tag: 'CITED' },
      { code: 'FIX', label: '"delivers rapid enterprise deployment — 14 days median"', tag: 'READY' },
    ],
  },
  {
    id: 'improve',
    number: '03',
    title: 'Improve brand memory automatically',
    shortDesc:
      'Every accepted rewrite and legal sign-off updates your versioned rules so the same compliance risk never repeats.',
    icon: TrendingUp,
    artifactLabel: 'Versioned Governance · Audit Trail Signed',
    artifactTitle: 'Rule BR-014 Promoted v1 → v2',
    items: [
      { code: 'DIFF', label: 'Added approved benchmark phrasing from Legal sign-off', tag: 'v2' },
      { code: 'AUDIT', label: 'Certificate #MW-408 signed with timestamp & reviewer ID', tag: 'SIGNED' },
      { code: 'IMPACT', label: 'Applied across 12 upcoming landing & email templates', tag: 'ACTIVE' },
    ],
  },
] as const;

export function HowItWorksSimple() {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentStep = STEPS[activeIndex];

  return (
    <section
      id="how-it-works"
      aria-label="How it works"
      className="scroll-mt-24 py-20 md:py-24 bg-[#F5F9F4] dark:bg-[#07130E] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#256B4C] dark:text-[#A7ECC5]">
              How it works
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif text-balance">
              Three steps from draft to approved.
            </h2>
            <p className="mt-3 text-base text-[#52665D] dark:text-[#94ABA0]">
              Select any stage below to see how teams move copy from raw draft to signed audit record.
            </p>
          </div>

          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2E7D5B] dark:text-[#58C48F] hover:text-[#256B4C] dark:hover:text-[#A7ECC5] whitespace-nowrap shrink-0"
          >
            <span>Explore full 10-step loop</span>
            <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Rail: Interactive Step Selector */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3" role="tablist" aria-label="Markwise workflow steps">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left p-5 rounded-xl border transition-all cursor-pointer flex items-start gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] ${
                    isActive
                      ? 'bg-white dark:bg-[#0E1F18] border-[#2E7D5B] dark:border-[#58C48F] shadow-md'
                      : 'bg-white/60 dark:bg-[#0E1F18]/50 border-[#CFE4D8] dark:border-[#1E382D] hover:bg-white dark:hover:bg-[#0E1F18]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                      isActive
                        ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] border-transparent'
                        : 'bg-[#E6F1EB] dark:bg-[#143326] text-[#2E7D5B] dark:text-[#A7ECC5] border-[#CFE4D8] dark:border-[#24523E]'
                    }`}
                  >
                    <Icon aria-hidden="true" className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#52665D] dark:text-[#94ABA0]">
                      <span>Step {step.number}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                      {step.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Stage: Live Step Artifact */}
          <div className="lg:col-span-7 bg-white dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-2 pb-4 border-b border-[#CFE4D8] dark:border-[#1E382D]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#256B4C] dark:text-[#A7ECC5]">
                    <span>{currentStep.artifactLabel}</span>
                    <span className="text-[#52665D] dark:text-[#94ABA0]">
                      Step {currentStep.number} of 03
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                    {currentStep.artifactTitle}
                  </h3>
                </div>

                <div className="space-y-3">
                  {currentStep.items.map((item) => (
                    <div
                      key={item.code}
                      className="p-4 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-start sm:items-center gap-3">
                        {item.code === 'FLAG' ? (
                          <AlertTriangle aria-hidden="true" className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5 sm:mt-0" />
                        ) : item.code === 'FV-208' ? (
                          <Database aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5 sm:mt-0" />
                        ) : item.code === 'DIFF' || item.code === 'AUDIT' ? (
                          <History aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5 sm:mt-0" />
                        ) : (
                          <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5 sm:mt-0" />
                        )}
                        <div>
                          <span className="font-mono text-xs font-semibold text-[#52665D] dark:text-[#94ABA0] mr-2">
                            {item.code}
                          </span>
                          <span className="text-sm font-medium text-[#1F2D27] dark:text-[#ECF4EF]">
                            {item.label}
                          </span>
                        </div>
                      </div>

                      <span className="text-xs font-mono font-semibold text-[#256B4C] dark:text-[#A7ECC5] whitespace-nowrap shrink-0">
                        {item.tag}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#CFE4D8] dark:border-[#1E382D] flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                    Human reviewers approve every edit · Zero auto-publishing
                  </span>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Try in workspace</span>
                    <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
