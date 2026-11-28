'use client';

import Link from 'next/link';
import {
  Shield,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  FileCode2,
  CheckCircle2,
  Lock,
  Cpu,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#F5F9F4] dark:bg-[#07130E] text-[#1F2D27] dark:text-[#ECF4EF] transition-colors duration-300 font-sans selection:bg-[#2E7D5B]/20 selection:text-[#1F2D27] dark:selection:bg-[#58C48F]/30 dark:selection:text-[#ECF4EF]">
      {/* Top Docs Header */}
      <header className="border-b border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/90 dark:bg-[#07130E]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <span className="text-[#CFE4D8] dark:text-[#1E382D]">|</span>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white flex items-center justify-center text-xs">
                <Shield className="w-3.5 h-3.5" />
              </div>
              <span className="font-serif font-bold text-sm tracking-tight text-[#1F2D27] dark:text-[#ECF4EF]">
                Markwise Documentation
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] rounded-full transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <span>Try Live Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Docs Content */}
      <main id="main-content" className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Hero Section */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F1EB] dark:bg-[#143326] border border-[#CFE4D8] dark:border-[#24523E] text-[#256B4C] dark:text-[#A7ECC5] text-xs font-semibold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Developer & Governance Codex</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif leading-[1.12]">
            Brand Governance Infrastructure & Documentation
          </h1>

          <p className="text-[#52665D] dark:text-[#94ABA0] text-base sm:text-lg max-w-3xl leading-relaxed">
            Markwise bridges creative marketing workflows and legal-regulatory codices. Learn how deterministic evidence anchors, AI-assisted rule enforcement, and versioned rule synthesis work.
          </p>
        </div>

        {/* Section 1: The Markwise Loop */}
        <section className="bg-white dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 text-[#1F2D27] dark:text-[#ECF4EF]">
            <Cpu className="w-5 h-5 text-[#2E7D5B] dark:text-[#58C48F]" />
            <h2 className="text-xl font-bold font-serif">1. The Verification Architecture</h2>
          </div>
          <p className="text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
            Every submission undergoes multi-stage continuous governance before publication:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[#F5F9F4] dark:bg-[#07130E] border border-[#CFE4D8] dark:border-[#1E382D] space-y-2">
              <span className="font-mono text-xs font-bold text-[#256B4C] dark:text-[#A7ECC5]">PHASE 01</span>
              <h4 className="text-sm font-bold">Content Ingestion</h4>
              <p className="text-xs text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                Raw marketing drafts, ad copy, or press releases are parsed and sanitized with strict length constraints (&le; 5,000 chars).
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F5F9F4] dark:bg-[#07130E] border border-[#CFE4D8] dark:border-[#1E382D] space-y-2">
              <span className="font-mono text-xs font-bold text-[#256B4C] dark:text-[#A7ECC5]">PHASE 02</span>
              <h4 className="text-sm font-bold">AI Audit & Evidence Matching</h4>
              <p className="text-xs text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                Gemini reviews statements against active organization rules, linking each claim directly to approved Fact Vault evidence anchors.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F5F9F4] dark:bg-[#07130E] border border-[#CFE4D8] dark:border-[#1E382D] space-y-2">
              <span className="font-mono text-xs font-bold text-[#256B4C] dark:text-[#A7ECC5]">PHASE 03</span>
              <h4 className="text-sm font-bold">One-Click Remediation</h4>
              <p className="text-xs text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                Creators accept compliant rewrites or dismiss flags with auditable rationales that update the versioned brand rulebook.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Rule Engine */}
        <section className="bg-white dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 text-[#1F2D27] dark:text-[#ECF4EF]">
            <FileCode2 className="w-5 h-5 text-[#2E7D5B] dark:text-[#58C48F]" />
            <h2 className="text-xl font-bold font-serif">2. Brand Brain: Rule Specifications</h2>
          </div>
          <p className="text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
            Rules are stored in PostgreSQL via Prisma with immutable version tracking. Each rule belongs to one of three primary classifications:
          </p>
          <ul className="space-y-2.5 text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5" />
              <span><strong>Terminology Rules:</strong> Restricts unapproved jargon, forbidden superlatives (&quot;fastest&quot;, &quot;guaranteed&quot;), and trademark misspellings.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5" />
              <span><strong>Compliance & Legal Rules:</strong> Enforces mandatory disclosures, FTC testimonial disclaimers, FDA medical device boundaries, and SOC 2 data privacy claims.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5" />
              <span><strong>Voice & Tone Rules:</strong> Evaluates copy posture, clarity, sentiment, and reading comprehension levels for executive communication.</span>
            </li>
          </ul>
        </section>

        {/* Section 3: REST API & Webhooks */}
        <section className="bg-white dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 text-[#1F2D27] dark:text-[#ECF4EF]">
            <Layers className="w-5 h-5 text-[#2E7D5B] dark:text-[#58C48F]" />
            <h2 className="text-xl font-bold font-serif">3. API Reference Endpoint Summary</h2>
          </div>
          <div className="overflow-x-auto text-xs font-mono">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-[#CFE4D8] dark:border-[#1E382D] text-left text-[#1F2D27] dark:text-[#ECF4EF]">
                  <th className="py-2.5 pr-4">Method</th>
                  <th className="py-2.5 pr-4">Endpoint</th>
                  <th className="py-2.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CFE4D8]/60 dark:divide-[#1E382D]/80">
                <tr>
                  <td className="py-2.5 pr-4 font-bold text-[#2E7D5B] dark:text-[#58C48F]">POST</td>
                  <td className="py-2.5 pr-4">/api/review/run</td>
                  <td className="py-2.5 text-[#52665D] dark:text-[#94ABA0]">Dispatches draft to Gemini engine and persists detected issues.</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-bold text-teal-700 dark:text-teal-300">GET</td>
                  <td className="py-2.5 pr-4">/api/rules</td>
                  <td className="py-2.5 text-[#52665D] dark:text-[#94ABA0]">Retrieves active organization rules with version timestamps.</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-bold text-[#2E7D5B] dark:text-[#58C48F]">POST</td>
                  <td className="py-2.5 pr-4">/api/rules/from-issue</td>
                  <td className="py-2.5 text-[#52665D] dark:text-[#94ABA0]">Codifies a human correction into a newly versioned rule.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* CTA Card */}
        <div className="p-8 rounded-2xl bg-[#183529] dark:bg-[#0E1F18] border border-[#24523E] text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1.5 text-center sm:text-left">
            <h3 className="text-xl font-bold font-serif">Ready to test the live platform?</h3>
            <p className="text-xs sm:text-sm text-[#D7ECE0]">
              Access the live review studio, verify sample copy, and inspect the continuous governance telemetry.
            </p>
          </div>
          <Link
            href="/login"
            className="px-6 py-3 text-xs sm:text-sm font-semibold text-[#183529] bg-white hover:bg-[#E6F1EB] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] rounded-full transition-all shrink-0 inline-flex items-center gap-2 shadow-sm"
          >
            <span>Launch Live Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}

