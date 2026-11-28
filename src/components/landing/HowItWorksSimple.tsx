'use client';

import { PenTool, ShieldCheck, TrendingUp, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Create',
    description:
      'Import your brand guidelines, compliance rules, and approved Fact Vault evidence in under 5 minutes.',
    icon: PenTool,
  },
  {
    number: '02',
    title: 'Check',
    description:
      'Scan marketing drafts, web pages, and PDFs before publish. Every flagged claim cites the exact rule and reason.',
    icon: ShieldCheck,
  },
  {
    number: '03',
    title: 'Improve',
    description:
      'Turn every human edit and legal sign-off into versioned brand intelligence so the same mistake never repeats.',
    icon: TrendingUp,
  },
];

export function HowItWorksSimple() {
  return (
    <section
      id="how-it-works"
      aria-label="How it works"
      className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#256B4C] dark:text-[#A7ECC5]">
          How it works
        </span>
        <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
          Three steps from draft to approved.
        </h2>
        <p className="mt-3 text-base text-[#52665D] dark:text-[#94ABA0]">
          Create your rules, check every claim automatically, and improve with every review.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="relative bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-[#E6F1EB] dark:bg-[#143326] text-[#2E7D5B] dark:text-[#A7ECC5] flex items-center justify-center border border-[#CFE4D8] dark:border-[#24523E]">
                    <Icon aria-hidden="true" className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#52665D] dark:text-[#94ABA0]">
                    Step {step.number}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                  {step.description}
                </p>
              </div>

              {index < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#F5F9F4] dark:bg-[#07130E] border border-[#CFE4D8] dark:border-[#1E382D] items-center justify-center text-[#2E7D5B] dark:text-[#A7ECC5]"
                >
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
