'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, ShieldCheck } from 'lucide-react';
import { calculatePlanPrice } from '@/utils/governance';
import { PLANS } from './pricingData';

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState<boolean>(true);

  return (
    <div className="py-20 md:py-28 bg-brand-ivory-light dark:bg-[#06141B] border-t border-brand-border dark:border-[#253745]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-forest/10 dark:bg-[#11212D] text-brand-forest dark:text-[#CCD0CE] border border-brand-forest/20 dark:border-[#253745] mb-3">
            <span>Enterprise-Grade Transparent Pricing</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-brand-ink dark:text-[#CCD0CE] font-serif">
            Predictable brand protection.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-brand-muted dark:text-[#9BA8AB]">
            One regulatory fine or brand PR crisis costs millions. Markwise provides continuous peace of mind starting at {isAnnual ? '$392' : '$490'}/month.
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              className={`text-sm font-semibold transition-colors cursor-pointer ${!isAnnual ? 'text-brand-ink dark:text-[#CCD0CE] font-bold' : 'text-brand-subtle dark:text-[#9BA8AB] hover:text-brand-ink dark:hover:text-[#CCD0CE]'}`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(!isAnnual)}
              className="w-14 h-8 rounded-full bg-brand-forest dark:bg-[#253745] p-1 relative transition-colors focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:outline-none cursor-pointer"
              role="switch"
              aria-checked={isAnnual}
              aria-label="Toggle Annual or Monthly Billing"
            >
              <div className={`w-6 h-6 rounded-full bg-white shadow-xs transition-transform duration-200 ${isAnnual ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              className={`text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${isAnnual ? 'text-brand-ink dark:text-[#CCD0CE] font-bold' : 'text-brand-subtle dark:text-[#9BA8AB] hover:text-brand-ink dark:hover:text-[#CCD0CE]'}`}
            >
              <span>Annual Billing</span>
              <span className="text-xs font-bold text-[#11212D] dark:text-[#CCD0CE] bg-[#CCD0CE]/60 dark:bg-[#253745] px-2 py-0.5 rounded-full border border-[#9BA8AB]/60 dark:border-[#4A5C6A]">Save 20%</span>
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
                    ? 'bg-white dark:bg-[#11212D] border-brand-forest dark:border-[#4A5C6A] shadow-lg ring-2 ring-brand-forest/10 dark:ring-[#253745] lg:-translate-y-2'
                    : 'bg-brand-cream dark:bg-[#11212D]/60 border-brand-border dark:border-[#253745] shadow-xs hover:bg-white dark:hover:bg-[#11212D]'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#11212D] dark:bg-[#CCD0CE] text-white dark:text-[#06141B] text-[11px] font-bold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-xs">
                    {plan.badge}
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-bold text-brand-ink dark:text-[#CCD0CE] font-serif">{plan.name}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-brand-muted dark:text-[#9BA8AB] leading-relaxed min-h-[40px]">{plan.description}</p>
                  <div className="mt-6 pb-6 border-b border-brand-border dark:border-[#253745]">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl sm:text-5xl font-bold text-brand-ink dark:text-[#CCD0CE] tracking-tight font-serif tabular-nums">${pricing.baseMonthlyRate}</span>
                      <span className="text-xs sm:text-sm text-brand-subtle dark:text-[#9BA8AB] font-medium">/ month</span>
                    </div>
                    <div className="mt-1 text-xs text-brand-subtle dark:text-[#9BA8AB]">
                      {isAnnual ? <span>Billed annually (${pricing.baseMonthlyRate * 12}/year)</span> : <span>Billed monthly</span>}
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    <span className="text-[11px] font-bold text-brand-forest dark:text-[#9BA8AB] uppercase tracking-wider block">Everything Included:</span>
                    <ul className="space-y-2.5">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-brand-ink dark:text-[#CCD0CE]">
                          <Check aria-hidden="true" className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-brand-border dark:border-[#253745]">
                  <Link
                    href="/login"
                    className={`w-full py-3.5 px-4 rounded-xl text-sm font-bold transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] shadow-xs focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none ${
                      isFeatured
                        ? 'bg-[#11212D] hover:bg-[#253745] text-white dark:bg-[#CCD0CE] dark:text-[#06141B] dark:hover:bg-white shadow-md'
                        : plan.id === 'custom'
                        ? 'bg-[#253745] hover:bg-[#11212D] text-white dark:bg-[#253745] dark:hover:bg-[#4A5C6A] dark:text-[#CCD0CE]'
                        : 'border-2 border-[#11212D] text-[#11212D] hover:bg-[#11212D] hover:text-white dark:border-[#253745] dark:text-[#CCD0CE] dark:hover:bg-[#253745] dark:hover:text-white'
                    }`}
                  >
                    <span>{plan.id === 'custom' ? 'Book Enterprise Demo' : 'Start Free Pilot'} &rarr;</span>
                  </Link>
                  <p className="mt-2 text-center text-[11px] text-brand-subtle dark:text-[#9BA8AB]">
                    {plan.id === 'custom' ? 'Custom SLA & private deployment consultation' : 'No credit card required for pilot setup'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white dark:bg-[#11212D] border border-brand-border dark:border-[#253745] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xs">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-forest/10 dark:bg-[#06141B] text-brand-forest dark:text-[#CCD0CE] border border-transparent dark:border-[#253745] flex items-center justify-center shrink-0">
              <ShieldCheck aria-hidden="true" className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-brand-ink dark:text-[#CCD0CE] font-serif">Need Custom Security &amp; Data Retention Covenants?</h3>
              <p className="text-xs sm:text-sm text-brand-muted dark:text-[#9BA8AB] mt-0.5">We sign Business Associate Agreements (BAA), custom DPAs, and provide dedicated single-tenant VPC options.</p>
            </div>
          </div>
          <Link
            href="/login"
            className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-brand-forest dark:text-[#CCD0CE] border border-brand-forest/30 dark:border-[#253745] hover:bg-brand-cream dark:hover:bg-[#253745] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-brand-coral focus-visible:outline-none"
          >
            Request Security Whitepaper
          </Link>
        </div>
      </div>
    </div>
  );
}
