'use client';

import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/landing/Hero';
import { DashboardPreview } from '@/components/landing/DashboardPreview';
import { HowItWorksSimple } from '@/components/landing/HowItWorksSimple';
import { KeyBenefits } from '@/components/landing/KeyBenefits';
import { TrustSection } from '@/components/landing/TrustSection';
import { PricingSection } from '@/components/landing/PricingSection';
import { FinalCta } from '@/components/landing/FinalCta';
import { Footer } from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <div className="bg-[#F2F4F4] dark:bg-[#06141B] min-h-screen text-[#06141B] dark:text-[#CCD0CE] selection:bg-[#4A5C6A]/25 selection:text-[#06141B] dark:selection:bg-[#4A5C6A]/45 dark:selection:text-[#CCD0CE] overflow-x-hidden font-sans transition-colors duration-300">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="space-y-20 md:space-y-28 focus:outline-none">
        {/* 1. Hero + Sample Review */}
        <Hero />

        {/* 2. Product Proof */}
        <section id="product-proof" aria-label="Product Proof" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#4A5C6A] dark:text-[#9BA8AB]">
              Interactive Workspace
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#06141B] dark:text-[#CCD0CE] font-serif">
              See how teams review copy in production.
            </h2>
            <p className="mt-3 text-base text-[#4A5C6A] dark:text-[#9BA8AB]">
              Explore live brand rules, claim flags, approvals, and your Fact Vault in one place.
            </p>
          </div>
          <DashboardPreview />
        </section>

        {/* 3. How It Works (3 steps: Create -> Check -> Improve) */}
        <HowItWorksSimple />

        {/* 4. Key Benefits (3 cards) */}
        <KeyBenefits />

        {/* 5. Trust / Security Proof */}
        <TrustSection />

        {/* 6. Pricing */}
        <section id="pricing" aria-label="Enterprise Pricing" className="scroll-mt-24">
          <PricingSection />
        </section>

        {/* 7. Final CTA */}
        <FinalCta />
      </main>

      <Footer />
    </div>
  );
}
