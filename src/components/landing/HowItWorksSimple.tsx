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
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#4A5C6A] dark:text-[#9BA8AB]">
          How It Works
        </span>
        <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#06141B] dark:text-[#CCD0CE] font-serif">
          Three steps from draft to approved.
        </h2>
        <p className="mt-3 text-base text-[#4A5C6A] dark:text-[#9BA8AB]">
          Create your rules, check every claim automatically, and improve with every review.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="relative bg-white dark:bg-[#11212D] rounded-2xl border border-[#CCD0CE] dark:border-[#253745] p-7 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-[#E5E9E9] dark:bg-[#06141B] text-[#11212D] dark:text-[#CCD0CE] flex items-center justify-center border border-[#CCD0CE] dark:border-[#253745]">
                    <Icon aria-hidden="true" className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-bold text-[#4A5C6A] dark:text-[#9BA8AB]">
                    STEP {step.number}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#06141B] dark:text-[#CCD0CE] font-serif">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed">
                  {step.description}
                </p>
              </div>

              {index < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#F2F4F4] dark:bg-[#06141B] border border-[#CCD0CE] dark:border-[#253745] items-center justify-center text-[#4A5C6A] dark:text-[#9BA8AB]"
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
