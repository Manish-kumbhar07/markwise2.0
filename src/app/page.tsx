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
    <div className="bg-[#F5F9F4] dark:bg-[#07130E] min-h-screen text-[#1F2D27] dark:text-[#ECF4EF] selection:bg-[#2E7D5B]/20 selection:text-[#1F2D27] dark:selection:bg-[#58C48F]/30 dark:selection:text-[#ECF4EF] overflow-x-hidden font-sans transition-colors duration-300">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        {/* 1. Hero + Crisp White Live Claim Workbench */}
        <Hero />

        {/* 2. Deep Evergreen Product Proof Showcase Band */}
        <section
          id="product-proof"
          aria-label="Product Proof"
          className="scroll-mt-24 py-20 md:py-24 bg-[#183529] dark:bg-[#0B1A13] text-[#ECF4EF] border-b border-[#24523E] relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(88,196,143,0.16),transparent_68%)]"
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#A7ECC5]">
                Interactive Workspace
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white font-serif text-balance">
                See how teams review copy in production.
              </h2>
              <p className="mt-3 text-base text-[#B6CFC2]">
                Jump straight to any workflow below—edit flagged copy, anchor verified facts, toggle rules, or clear approvals live.
              </p>
            </div>
            <DashboardPreview />
          </div>
        </section>

        {/* 3. How It Works (Interactive Step Rail + Live Stage on Botanical Sage) */}
        <HowItWorksSimple />

        {/* 4. Key Benefits (Asymmetric 2+1 Bento on Crisp White) */}
        <KeyBenefits />

        {/* 5. Trust / Security Proof (Deep Evergreen Anchor Band) */}
        <TrustSection />

        {/* 6. Pricing (Botanical Sage Canvas) */}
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
