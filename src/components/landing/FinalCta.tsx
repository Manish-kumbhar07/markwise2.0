'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function FinalCta() {
  return (
    <section
      aria-label="Get Started"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20"
    >
      <div className="bg-[#193B2C] dark:bg-[#0E1F18] rounded-2xl border border-[#255440] dark:border-[#1E382D] p-8 sm:p-12 text-center shadow-sm">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-serif max-w-2xl mx-auto">
          Catch risky claims before your customers or regulators do.
        </h2>
        <p className="mt-4 text-base text-[#D3E8DC] max-w-xl mx-auto">
          Start your first brand compliance review in under 5 minutes.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Link
            href="/login"
            className="group px-6 py-3 h-12 text-sm font-semibold text-[#07130E] bg-[#A7ECC5] hover:bg-[#C3F3D8] dark:bg-[#58C48F] dark:hover:bg-[#7AD6A8] rounded-lg transition-colors inline-flex items-center gap-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7ECC5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#193B2C]"
          >
            <span>Start free review</span>
            <ArrowRight
              aria-hidden="true"
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </Link>
          <p className="text-sm text-[#A6C4B5]">
            No credit card required · Your data stays private
          </p>
        </div>
      </div>
    </section>
  );
}
