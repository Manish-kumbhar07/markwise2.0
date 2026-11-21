import { useState } from 'react';
import Link from 'next/link';
import { Check, ShieldCheck, ArrowRight } from 'lucide-react';
import { calculatePlanPrice, PricingPlan } from '../utils/governance';
import { ComparisonTable } from './ComparisonTable';

interface PricingSectionProps {
  onOpenGetStarted?: () => void;
}

export const PRICING_DATA = {
  growth: { monthly: 490, annual: 392 },
  enterprise: { monthly: 1250, annual: 1000 },
  custom: { monthly: 3200, annual: 2560 },
};

const PLANS: PricingPlan[] = [
  {
    id: 'growth',
    name: 'Growth Governance',
    monthlyPrice: PRICING_DATA.growth.monthly,
    annualPricePerMonth: PRICING_DATA.growth.annual,
    seatsIncluded: 10,
    costPerExtraSeat: 35,
    description: 'For growing marketing, content, and communications teams establishing rigorous brand safety.',
    features: [
      'Up to 10 Brand Guardians included',
      '50,000 reviewed words / month',
      'Full 10-Step Markwise Loop access',
      'Live Explainability & Causal Reasoning',
      'Up to 50 Versioned Living Brand Rules',
      'Evidence linking (Google Drive & Box)',
      'CMS Webhooks (Webflow & WordPress)',
      'Standard 24-hour support SLA',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Governance',
    monthlyPrice: PRICING_DATA.enterprise.monthly,
    annualPricePerMonth: PRICING_DATA.enterprise.annual,
    seatsIncluded: 25,
    costPerExtraSeat: 30,
    badge: 'Most Popular for Enterprise',
    description: 'For regulated industries, global brands, and multi-tier legal and communications organizations.',
    features: [
      '25 Brand Guardians included (expandable)',
      '250,000 reviewed words / month',
      'Unlimited Versioned Living Rules & Diffs',
      'Regulatory Rule Packs (FTC, FDIC, FDA, SEC)',
      'Full Cryptographic Audit Trail & Seals',
      'Okta, Azure AD & Google SAML SSO',
      'Tamper-proof Staging Drift Prevention',
      'Dedicated Brand Policy Architect',
      'Target 99.9% Availability (Pilot Phase)',
    ],
  },
  {
    id: 'custom',
    name: 'Global Sovereign',
    monthlyPrice: PRICING_DATA.custom.monthly,
    annualPricePerMonth: PRICING_DATA.custom.annual,
    seatsIncluded: 100,
    costPerExtraSeat: 25,
    description: 'For global conglomerates, defense, and multinational health systems requiring sovereign cloud isolation.',
    features: [
      'Unlimited Enterprise Seats & Workspaces',
      'Custom Volume (1M+ words/month)',
      'Private Cloud VPC or On-Premise Deployment',
      'Custom LLM Fine-Tuning on Internal Policies',
      'Zero Data Retention (ZDR) Legal Covenant',
      'Custom Jurisdiction Rules (EU AI Act, APAC)',
      '24/7 Dedicated Legal Response Desk',
      'Quarterly Executive Governance Audits',
    ],
  },
];

export function PricingSection({ onOpenGetStarted }: PricingSectionProps = {}) {
  const [isAnnual, setIsAnnual] = useState<boolean>(true);
  const [extraSeats] = useState<number>(0);

  return (
    <section id="pricing" className="py-20 md:py-28 bg-[#FFFFFF] dark:bg-[#06141B]/40 border-t border-[#CCD0CE] dark:border-[#253745] relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* 1. Markwise vs. Generic AI Comparison Table */}
        <ComparisonTable />

        {/* 2. Predictable Transparent Pricing Tier Section */}
        <div>
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#253745]/10 dark:bg-white/10 text-[#253745] dark:text-[#E5EEDC] border border-[#253745]/20 dark:border-white/20 mb-3">
              <span>Enterprise-Grade Transparent Pricing</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#06141B] dark:text-[#F2F4F4] font-inter">
              Predictable brand protection.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#4A5C6A] dark:text-[#CBD5C0]">
              One regulatory fine or brand PR crisis costs millions. Markwise provides continuous peace of mind starting at {isAnnual ? '$392' : '$490'}/month.
            </p>

            {/* Billing Cycle Toggle */}
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsAnnual(false)}
                className={`text-sm font-semibold transition-colors cursor-pointer ${
                  !isAnnual ? 'text-[#06141B] dark:text-white font-bold' : 'text-[#4A5C6A] hover:text-[#06141B]'
                }`}
              >
                Monthly Billing
              </button>

              <button
                type="button"
                onClick={() => setIsAnnual(!isAnnual)}
                className="w-14 h-8 rounded-full bg-[#253745] p-1 relative transition-colors focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none cursor-pointer"
                role="switch"
                aria-checked={isAnnual}
                aria-label="Toggle Annual or Monthly Billing"
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                    isAnnual ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setIsAnnual(true)}
                className={`text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
                  isAnnual ? 'text-[#06141B] dark:text-white font-bold' : 'text-[#4A5C6A] hover:text-[#06141B]'
                }`}
              >
                <span>Annual Billing</span>
                <span className="text-xs font-bold text-[#4A5C6A] bg-[#4A5C6A]/10 px-2 py-0.5 rounded-full border border-[#4A5C6A]/20">
                  Save 20%
                </span>
              </button>
            </div>
          </div>

          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {PLANS.map((plan) => {
              const pricing = calculatePlanPrice(plan, isAnnual, extraSeats);
              const isFeatured = plan.id === 'enterprise';

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl border p-7 sm:p-9 flex flex-col justify-between transition-all duration-200 relative ${
                    isFeatured
                      ? 'bg-white dark:bg-[#253745] border-[#253745] shadow-lg ring-2 ring-[#253745]/10 lg:-translate-y-2'
                      : 'bg-[#E5E9E9] dark:bg-white/5 border-[#CCD0CE] dark:border-[#253745] shadow-xs hover:bg-white dark:hover:bg-white/10'
                  }`}
                >
                  {/* Badge for featured plan */}
                  {plan.badge && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#253745] text-white text-[11px] font-bold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-xs">
                      {plan.badge}
                    </div>
                  )}

                  <div>
                    <h3 className="text-xl font-bold text-[#06141B] dark:text-[#F2F4F4] font-inter">
                      {plan.name}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#4A5C6A] dark:text-[#CBD5C0] leading-relaxed min-h-[40px]">
                      {plan.description}
                    </p>

                    {/* Price display */}
                    <div className="mt-6 pb-6 border-b border-[#CCD0CE] dark:border-[#253745]">
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl sm:text-5xl font-bold text-[#06141B] dark:text-[#F2F4F4] tracking-tight font-inter">
                          ${pricing.baseMonthlyRate}
                        </span>
                        <span className="text-xs sm:text-sm text-[#4A5C6A] dark:text-[#CBD5C0] font-medium">
                          / month
                        </span>
                      </div>

                      <div className="mt-1 text-xs text-[#4A5C6A] dark:text-[#CBD5C0]">
                        {isAnnual ? (
                          <span>Billed annually (${pricing.baseMonthlyRate * 12}/year)</span>
                        ) : (
                          <span>Billed monthly</span>
                        )}
                      </div>
                    </div>

                    {/* Features list */}
                    <div className="mt-6 space-y-3">
                      <span className="text-[11px] font-bold text-[#253745] dark:text-[#E5EEDC] uppercase tracking-wider block">
                        Everything Included:
                      </span>
                      <ul className="space-y-2.5">
                        {plan.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-[#06141B] dark:text-[#F2F4F4]"
                          >
                            <Check className="w-4 h-4 text-[#253745] dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Card CTA */}
                  <div className="mt-8 pt-6 border-t border-[#CCD0CE] dark:border-[#253745]">
                    <Link
                      href="/login"
                      onClick={onOpenGetStarted}
                      className={`w-full py-3.5 px-4 rounded-xl text-sm font-bold transition-all duration-150 inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] shadow-xs focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none ${
                        isFeatured
                          ? 'bg-[#4A5C6A] hover:bg-[#253745] text-white shadow-md'
                          : plan.id === 'custom'
                          ? 'bg-[#11212D] hover:bg-[#06141B] text-white'
                          : 'border-2 border-[#253745] text-[#253745] hover:bg-[#253745] hover:text-white dark:border-[#E5EEDC] dark:text-[#E5EEDC] dark:hover:bg-[#E5EEDC] dark:hover:text-[#11212D]'
                      }`}
                    >
                      <span>
                        {plan.id === 'custom' ? 'Book Enterprise Demo' : 'Start Free Pilot'} &rarr;
                      </span>
                    </Link>
                    <p className="mt-2 text-center text-[11px] text-[#4A5C6A] dark:text-[#CBD5C0]">
                      {plan.id === 'custom'
                        ? 'Custom SLA & private deployment consultation'
                        : 'No credit card required for pilot setup'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Security & Regulatory Compliance Banner */}
        <div className="mt-16 bg-white border border-[#CCD0CE] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xs">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E5E9E9] text-[#253745] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h4 className="font-bold text-base text-[#06141B] font-inter">
                Need Custom Security & Data Retention Covenants?
              </h4>
              <p className="text-xs sm:text-sm text-[#4A5C6A] mt-0.5">
                We sign Business Associate Agreements (BAA), custom Data Processing Agreements (DPA), and provide dedicated single-tenant VPC options.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenGetStarted}
            className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#253745] border border-[#253745]/30 hover:bg-[#E5E9E9] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:outline-none"
          >
            Request Security Whitepaper
          </button>
        </div>
      </div>
    </section>
  );
}
