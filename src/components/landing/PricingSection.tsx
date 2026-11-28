'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, ShieldCheck } from 'lucide-react';
import { calculatePlanPrice } from '@/utils/governance';
import { PLANS } from './pricingData';

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState<boolean>(true);

  return (
    <div className="py-20 md:py-28 bg-[#EAF2EC]/55 dark:bg-[#07130E] border-t border-[#CFE4D8] dark:border-[#1E382D] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E6F1EB] dark:bg-[#0E1F18] text-[#256B4C] dark:text-[#A7ECC5] border border-[#CFE4D8] dark:border-[#1E382D] mb-3">
            <span>Enterprise-Grade Transparent Pricing</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
            Predictable brand protection.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#52665D] dark:text-[#94ABA0]">
            One regulatory fine or brand PR crisis costs millions. Markwise provides continuous peace of mind starting at {isAnnual ? '$392' : '$490'}/month.
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`text-sm font-semibold transition-colors cursor-pointer ${!isAnnual ? 'text-[#1F2D27] dark:text-[#ECF4EF] font-bold' : 'text-[#6B7D74] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF]'}`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(!isAnnual)}
              className="w-14 h-8 rounded-full bg-[#2E7D5B] dark:bg-[#1E382D] p-1 relative transition-colors focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none cursor-pointer"
              role="switch"
              aria-checked={isAnnual}
              aria-label="Toggle Annual or Monthly Billing"
            >
              <div className={`w-6 h-6 rounded-full bg-white shadow-xs transition-transform duration-200 ${isAnnual ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${isAnnual ? 'text-[#1F2D27] dark:text-[#ECF4EF] font-bold' : 'text-[#6B7D74] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF]'}`}
            >
              <span>Annual Billing</span>
              <span className="text-xs font-bold text-[#256B4C] dark:text-[#A7ECC5] bg-[#E6F1EB] dark:bg-[#143326] px-2 py-0.5 rounded-full border border-[#CFE4D8] dark:border-[#24523E]">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {PLANS.map((plan) => {
            const pricing = calculatePlanPrice(plan, isAnnual, 0);
            const isFeatured = plan.id === 'enterprise';

            return (
              <div
                key={plan.id}
                className={`rounded-2xl border p-7 sm:p-9 flex flex-col justify-between transition-all duration-200 relative ${
                  isFeatured
                    ? 'bg-white dark:bg-[#0E1F18] border-[#2E7D5B] dark:border-[#58C48F] shadow-lg ring-2 ring-[#2E7D5B]/15 dark:ring-[#58C48F]/20 lg:-translate-y-2'
                    : 'bg-white/85 dark:bg-[#0E1F18]/75 border-[#CFE4D8] dark:border-[#1E382D] shadow-xs hover:bg-white dark:hover:bg-[#0E1F18]'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] text-[11px] font-bold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-xs">
                    {plan.badge}
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">{plan.name}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed min-h-[40px]">{plan.description}</p>
                  <div className="mt-6 pb-6 border-b border-[#CFE4D8] dark:border-[#1E382D]">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl sm:text-5xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] tracking-tight font-serif tabular-nums">${pricing.baseMonthlyRate}</span>
                      <span className="text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0] font-medium">/ month</span>
                    </div>
                    <div className="mt-1 text-xs text-[#52665D] dark:text-[#94ABA0]">
                      {isAnnual ? <span>Billed annually (${pricing.baseMonthlyRate * 12}/year)</span> : <span>Billed monthly</span>}
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    <span className="text-[11px] font-bold text-[#256B4C] dark:text-[#A7ECC5] uppercase tracking-wider block">Everything Included:</span>
                    <ul className="space-y-2.5">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1F2D27] dark:text-[#ECF4EF]">
                          <Check aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-[#CFE4D8] dark:border-[#1E382D]">
                  <Link
                    href="/login"
                    className={`w-full py-3.5 px-4 rounded-xl text-sm font-bold transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] shadow-xs focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none ${
                      isFeatured
                        ? 'bg-[#2E7D5B] hover:bg-[#256B4C] text-white dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] shadow-md'
                        : plan.id === 'custom'
                        ? 'bg-[#1F2D27] hover:bg-[#384B42] text-white dark:bg-[#1E382D] dark:hover:bg-[#2B4E3F] dark:text-[#ECF4EF]'
                        : 'border-2 border-[#2E7D5B] text-[#256B4C] hover:bg-[#2E7D5B] hover:text-white dark:border-[#24523E] dark:text-[#ECF4EF] dark:hover:bg-[#1E382D] dark:hover:text-white'
                    }`}
                  >
                    <span>Start free review &rarr;</span>
                  </Link>
                  <p className="mt-2 text-center text-[11px] text-[#52665D] dark:text-[#94ABA0]">
                    {plan.id === 'custom' ? 'Custom SLA & private deployment consultation' : 'No credit card required for pilot setup'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xs">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E6F1EB] dark:bg-[#143326] text-[#2E7D5B] dark:text-[#A7ECC5] border border-[#CFE4D8] dark:border-[#24523E] flex items-center justify-center shrink-0">
              <ShieldCheck aria-hidden="true" className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#1F2D27] dark:text-[#ECF4EF] font-serif">Need Custom Security &amp; Data Retention Covenants?</h3>
              <p className="text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0] mt-0.5">We sign Business Associate Agreements (BAA), custom DPAs, and provide dedicated single-tenant VPC options.</p>
            </div>
          </div>
          <Link
            href="/login"
            className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#256B4C] dark:text-[#ECF4EF] border border-[#CFE4D8] dark:border-[#24523E] hover:bg-[#E6F1EB] dark:hover:bg-[#143326] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none"
          >
            Request Security Whitepaper
          </Link>
        </div>
      </div>
    </div>
  );
}
