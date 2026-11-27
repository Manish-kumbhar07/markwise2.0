'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function FinalCta() {
  return (
    <section
      aria-label="Get Started"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20"
    >
      <div className="bg-[#11212D] dark:bg-[#11212D] rounded-3xl border border-[#253745] p-8 sm:p-14 text-center shadow-lg">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-serif max-w-2xl mx-auto">
          Catch risky claims before your customers or regulators do.
        </h2>
        <p className="mt-4 text-base text-[#CCD0CE] max-w-xl mx-auto">
          Start your first brand compliance review in under 5 minutes.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Link
            href="/login"
            className="group px-8 py-4 text-sm font-semibold text-white bg-[#E85D3F] hover:bg-[#D44D30] rounded-xl transition-all inline-flex items-center gap-2 shadow-[0_12px_28px_-10px_rgba(232,93,63,0.55)] focus-visible:ring-2 focus-visible:ring-[#E85D3F] focus-visible:outline-none"
          >
            <span>Start free review</span>
            <ArrowRight
              aria-hidden="true"
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </Link>
          <p className="text-xs text-[#9BA8AB]">
            No credit card required • Your data stays private
          </p>
        </div>
      </div>
    </section>
  );
}
