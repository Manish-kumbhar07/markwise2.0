'use client';

import Link from '@/lib/next-link';
import { Shield, ArrowLeft, AlertTriangle, Scale, CheckCircle2 } from 'lucide-react';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#F5F9F4] dark:bg-[#07130E] text-[#1F2D27] dark:text-[#ECF4EF] py-12 px-4 sm:px-6 lg:px-8 font-inter transition-colors duration-200">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#2E7D5B] dark:text-[#58C48F] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#E6F1EB] dark:bg-[#142920] border border-[#CFE4D8] dark:border-[#1E382D] text-[#2E7D5B] dark:text-[#A7ECC5]">
            <Scale className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F]" />
            Enterprise Terms & Conditions
          </div>
        </div>

        {/* Header */}
        <div className="border-b border-[#CFE4D8] dark:border-[#1E382D] pb-6 space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0]">
            Effective Date: November 2026 · Markwise Brand Governance Platform
          </p>
        </div>

        {/* AI Disclaimer Box */}
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <p className="font-semibold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            AI-Assisted Guidance — Not Legal Advice
          </p>
          <p>
            Markwise provides automated brand guideline analysis and compliance suggestions powered by artificial intelligence. Output does not constitute formal legal counsel or statutory legal certification. Organizations remain solely responsible for published statements.
          </p>
        </div>

        {/* Content Sections */}
        <div className="bg-[#FFFFFF] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] rounded-2xl p-6 sm:p-8 space-y-6 text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#1F2D27] dark:text-[#ECF4EF] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
              1. Platform Purpose & Scope
            </h2>
            <p>
              Markwise is designed to assist corporate communication, marketing, and legal teams in reviewing marketing materials against pre-configured rules and verified factual evidence before external distribution.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#1F2D27] dark:text-[#ECF4EF] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
              2. Acceptable Use Policy
            </h2>
            <p>
              Users agree not to input classified national security materials, malicious payloads, or unlawful content into the service. Submissions must adhere to applicable regulatory frameworks and enterprise acceptable use standards.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#1F2D27] dark:text-[#ECF4EF] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
              3. Limitation of Liability
            </h2>
            <p>
              In no event shall Markwise Technologies Inc. or its maintainers be liable for any indirect, punitive, or consequential damages resulting from marketing publications, regulatory fines, or reliance upon automated suggestions.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
