'use client';

import { FileCheck2, BookOpenCheck, History } from 'lucide-react';

const BENEFITS = [
  {
    icon: FileCheck2,
    title: 'Zero unsupported claims',
    description:
      'Automatically catch vague superlatives, unverified benchmarks, and risky guarantees before your copy reaches legal or goes live.',
  },
  {
    icon: BookOpenCheck,
    title: 'Exact rule citations',
    description:
      'Every flag points to the specific brand rule version and approved evidence source—never a black-box guess.',
  },
  {
    icon: History,
    title: 'Versioned brand intelligence',
    description:
      'When your team accepts or edits a suggestion, Markwise captures that decision so future campaigns stay consistent.',
  },
];

export function KeyBenefits() {
  return (
    <section
      id="features"
      aria-label="Key Benefits"
      className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#256B4C] dark:text-[#A7ECC5]">
          Key benefits
        </span>
        <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
          Built for teams that can&apos;t afford a compliance miss.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BENEFITS.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <div
              key={benefit.title}
              className="bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 shadow-sm"
            >
              <div className="w-10 h-10 rounded-lg bg-[#E6F1EB] dark:bg-[#143326] text-[#2E7D5B] dark:text-[#58C48F] border border-[#CFE4D8] dark:border-[#24523E] flex items-center justify-center mb-4">
                <Icon aria-hidden="true" className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                {benefit.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
