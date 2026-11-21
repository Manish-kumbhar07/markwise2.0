'use client';

import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/landing/Hero';
import { CreatorQuote } from '@/components/landing/CreatorQuote';
import { TheLoopSection } from '@/components/TheLoopSection';
import { FeatureTabs } from '@/components/landing/FeatureTabs';
import { ComparisonTable } from '@/components/landing/ComparisonTable';
import { PricingSection } from '@/components/landing/PricingSection';
import { Footer } from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <div className="bg-[#F2F4F4] dark:bg-[#06141B] min-h-screen text-[#06141B] dark:text-[#CCD0CE] selection:bg-[#4A5C6A]/25 selection:text-[#06141B] dark:selection:bg-[#4A5C6A]/45 dark:selection:text-[#CCD0CE] overflow-x-hidden font-sans transition-colors duration-300">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="space-y-20 md:space-y-28 focus:outline-none">
        <Hero />

        <TheLoopSection />

        <section id="features" aria-label="Core Capabilities" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FeatureTabs />
        </section>

        <section id="comparison" aria-label="Competitive Differentiation" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ComparisonTable />
        </section>

        <section id="pricing" aria-label="Enterprise Pricing" className="scroll-mt-24">
          <PricingSection />
        </section>

        <div className="pb-8">
          <CreatorQuote />
        </div>
      </main>

      <Footer />
    </div>
  );
}
