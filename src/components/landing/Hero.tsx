'use client';

import { useState } from 'react';
import Link from 'next/link';
import posthog from 'posthog-js';
import { ShieldCheck } from 'lucide-react';
import { ColdEmailCrowdHero } from '@/components/ui/cold-email-crowd-hero';
import { SampleReview } from './SampleReview';

export function Hero() {
  const [focusTrigger, setFocusTrigger] = useState(0);

  const handleFocusTester = () => {
    setFocusTrigger((prev) => prev + 1);
    const el = document.getElementById('sample-review-band');
    if (el) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <section aria-label="Markwise Hero and Live Claim Check">
      <ColdEmailCrowdHero
        brand="Markwise"
        showHeader={false}
        onPrimaryCtaClick={() =>
          posthog.capture('hero_cta_clicked', { button: 'start_free_review' })
        }
        onSecondaryCtaClick={handleFocusTester}
      />

      <div
        id="sample-review-band"
        className="scroll-mt-20 border-y border-[#CFE4D8] dark:border-[#1E382D] bg-white dark:bg-[#0B1B14] py-14 sm:py-20 transition-colors"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#256B4C] dark:text-[#A7ECC5]">
                Live Claim Check
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif text-balance">
                Test your own marketing copy in real time.
              </h2>
            </div>

            <Link
              href="/trust"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] whitespace-nowrap shrink-0"
            >
              <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
              <span>Private workspace · Finance, Healthcare &amp; SaaS</span>
            </Link>
          </div>

          <SampleReview focusTrigger={focusTrigger} />
        </div>
      </div>
    </section>
  );
}
