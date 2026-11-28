'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  PenTool,
  SearchCode,
  HelpCircle,
  Sparkles,
  CheckCheck,
  ShieldCheck,
  Send,
  Eye,
  Cpu,
  GitBranch,
  Bot,
  User,
  Layers,
  Check,
  FileCode2,
  Workflow,
  ExternalLink,
} from 'lucide-react';
import { LOOP_STEPS } from '@/data/loopSteps';

const STEP_ICONS: Record<string, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  PenTool,
  SearchCode,
  HelpCircle,
  Sparkles,
  CheckCheck,
  ShieldCheck,
  Send,
  Eye,
  Cpu,
  GitBranch,
};

// Rich simulated artifact mockups for every step
const STEP_MOCKUPS: Record<string, { label: string; code: string; highlight?: string }> = {
  create: {
    label: 'Campaign Draft Ingestion',
    code: `// Draft Ingested from Headless CMS / Google Docs
{
  "documentId": "doc_enterprise_q2_launch",
  "title": "Global Cloud Infrastructure Launch",
  "author": "growth-team@enterprise.com",
  "rawText": "Our ultra-secure platform provides 100% unbreakable data protection and 10x faster indexing than any competitor on the market.",
  "targetAudience": "Enterprise CTOs, CISO, IT Directors",
  "jurisdiction": "US-SEC / EU-GDPR"
}`,
  },
  check: {
    label: 'Multi-Layer AST Rule Evaluation',
    code: `// Evaluation Pipeline · 140+ Rules Evaluated in 1.2s
[SCAN] Tokenizing semantic sentences...
[SCAN] Analyzing claims against Policy Codices...
[FLAG] Sentence 1: "100% unbreakable data protection"
       -> Triggered: [BR-014: Absolute Security Claims] (Severity: HIGH)
[FLAG] Sentence 1: "10x faster indexing than any competitor"
       -> Triggered: [BR-089: Unsubstantiated Comparative Metric] (Severity: MEDIUM)`,
  },
  explain: {
    label: 'Causal Explainability Card',
    code: `// Causal Rationale Generated with Exact Citations
ISSUE CARD:
• WHY: Absolute claims of "100% unbreakable" violate FTC Section 5 & Enterprise Brand Guideline §3.2. No cryptographic system is mathematically infallible.
• RULE CITATION: BR-014 v2.3 ("Absolute Security & Privacy Assertions")
• REQUIRED PROOF: Fact Vault SOC 2 Type II Certification or ISO 27001 audit reference.
• RECOMMENDED REWRITE: "enterprise-grade encryption certified to SOC 2 Type II standards"`,
  },
  fix: {
    label: 'Human Review & Contextual Rewrite',
    code: `// Human Reviewer Interface · One-Click Contextual Fix
- "Our ultra-secure platform provides 100% unbreakable data protection..."
+ "Our cloud platform delivers enterprise-grade encryption certified to SOC 2 Type II standards..."

Reviewer Action: [ACCEPTED REVISION]
Reviewer Note: "Aligned with Q1 compliance guidelines approved by Legal."`,
  },
  verify: {
    label: 'Fact Vault Proof-of-Claim Anchor',
    code: `// Fact Vault Deterministic Cross-Verification
[QUERY] Match "SOC 2 Type II" -> Fact Vault Document Vault
[FOUND] Evidence ID: EV-2025-SOC2-REPORT
[STATUS] VALIDATED (Expires: 2026-12-31)
[PROOF ANCHOR] SOC 2 Type II Audit Report §4.2 (Deloitte & Touche, Nov 2025)
[CRYPTOGRAPHIC PROOF] SHA-256: 8a4c1f92e09b11d7e234801ca8b827cf4210d...`,
  },
  approve: {
    label: 'Multi-Tier Cryptographic Approval Seal',
    code: `// Cryptographic Audit Seal Generation
{
  "sealId": "SEAL-2026-04-89312",
  "approverRole": "Certified Brand Steward & Senior Legal Counsel",
  "approverEmail": "sarah.chen@enterprise.com",
  "approvedHash": "3f91b72a0883d6a4a15ef03212879c85771ea00d8a43f8e",
  "ruleVersionSnapshot": "BR-014 v2.3, BR-089 v1.8",
  "status": "APPROVED_FOR_PRODUCTION_RELEASE"
}`,
  },
  publish: {
    label: 'Automated Multi-Channel Dispatch',
    code: `// Dispatch Webhook Propagation · Zero Staging Drift
POST https://api.enterprise-cms.com/v1/publish
Headers: { "X-Markwise-Seal": "SEAL-2026-04-89312" }

[DISPATCH] Webflow Production: 200 OK (320ms)
[DISPATCH] HubSpot Marketing Hub: 200 OK (410ms)
[DISPATCH] Social Graph API: 200 OK (210ms)
[RESULT] Asset Live in Production across 3 endpoints.`,
  },
  monitor: {
    label: '24/7 Sentinel Live URL Prober',
    code: `// Sentinel Webhook & DOM Drift Detection
[PROBE] Target: https://enterprise.com/product/cloud
[STATUS] Checking DOM copy against Seal: SEAL-2026-04-89312...
[INTEGRITY] 100% Match (0 character drift detected)
[CADENCE] Polling frequency: Every 15 minutes
[ALERTS] Zero unauthorized post-publish modifications detected.`,
  },
  learn: {
    label: 'Meta-Learning Override Pattern Clustering',
    code: `// Meta-Learning Cluster Synthesis
[INPUT] 1,420 human editor decisions processed over last 30 days
[CLUSTER #48] Detected recurring friction on Rule BR-014:
              - 84 editors replaced "unbreakable" with "SOC 2 Type II certified"
              - 18 editors noted confusion around "bank-grade encryption"
[RECOMMENDATION] Update BR-014 to explicitly suggest SOC 2 phrasing and deprecate "bank-grade".`,
  },
  improve: {
    label: 'Living Rule Version Release (Git-like Changelog)',
    code: `// living-rules/BR-014.yaml (Updated to v2.4)
id: BR-014
version: "2.4" # Updated from 2.3 by Brand Policy Lead
title: "Absolute Security & Privacy Assertions"
severity: "HIGH"
changelog:
  - "v2.4: Added direct SOC 2 Type II replacement template based on 84 accepted editor corrections."
status: "DEPLOYED_COMPANY_WIDE"`,
  },
};

export default function HowItWorksPage() {
  const [filter, setFilter] = useState<'all' | 'ai' | 'human'>('all');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const filteredSteps = LOOP_STEPS.filter((step) => {
    if (filter === 'ai') return step.actor === 'AI';
    if (filter === 'human') return step.actor === 'Human';
    return true;
  });

  const activeStep = LOOP_STEPS[activeStepIndex] || LOOP_STEPS[0];
  const ActiveIcon = STEP_ICONS[activeStep.iconName] || Sparkles;
  const isActiveAI = activeStep.actor === 'AI';
  const activeMockup = STEP_MOCKUPS[activeStep.id] || STEP_MOCKUPS.explain;

  return (
    <div className="min-h-screen bg-[#F5F9F4] dark:bg-[#07130E] text-[#1F2D27] dark:text-[#ECF4EF] transition-colors duration-300 font-sans selection:bg-[#2E7D5B]/20 selection:text-[#1F2D27] dark:selection:bg-[#58C48F]/30 dark:selection:text-[#ECF4EF]">
      {/* Top Header Bar */}
      <header className="border-b border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/90 dark:bg-[#07130E]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] transition-colors"
            >
              <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <span className="text-[#CFE4D8] dark:text-[#1E382D]" aria-hidden="true">|</span>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white flex items-center justify-center text-xs shadow-2xs">
                <Workflow aria-hidden="true" className="w-3.5 h-3.5 text-white dark:text-[#A7ECC5]" />
              </div>
              <span className="font-serif font-bold text-sm tracking-tight text-[#1F2D27] dark:text-[#ECF4EF]">
                The 10-Step Markwise Loop
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/trust"
              className="text-xs font-semibold text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] transition-colors"
            >
              Trust Center
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] rounded-full transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:outline-none"
            >
              <span>Test Sandbox</span>
              <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main id="main-content" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12 sm:space-y-16">
        {/* Hero Section */}
        <div className="space-y-5 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6F1EB] dark:bg-[#143326] border border-[#CFE4D8] dark:border-[#24523E] text-[#256B4C] dark:text-[#A7ECC5] text-xs font-semibold uppercase tracking-wider">
            <Workflow aria-hidden="true" className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F]" />
            <span>Continuous Brand Governance Architecture</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold font-serif tracking-tight text-[#1F2D27] dark:text-[#ECF4EF]">
            The 10-Step Markwise Loop
          </h1>

          <p className="text-base sm:text-lg text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
            Enterprise brand governance cannot exist as a static PDF or a disconnected AI reviewer. Markwise operates as a continuous, closed-loop system where machine velocity executes scans and human judgment retains strategic governance:
          </p>

          {/* Color Legend Strip */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#2E7D5B] dark:bg-[#184E3A] text-white text-xs font-semibold shadow-2xs">
              <Bot aria-hidden="true" className="w-3.5 h-3.5 text-[#A7ECC5]" />
              <span>Emerald Green: 6 Autonomous AI Steps</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-600 dark:bg-amber-600/90 text-white text-xs font-semibold shadow-2xs">
              <User aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Amber Gold: 4 Human Strategic Gates</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E6F1EB] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] text-[#52665D] dark:text-[#94ABA0] text-xs font-mono">
              <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F]" />
              <span>Zero Drift · 100% Cryptographic Audit</span>
            </div>
          </div>
        </div>

        {/* 1. Interactive Horizontal Loop Stepper */}
        <section aria-labelledby="loop-stepper-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="loop-stepper-heading" className="text-xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]">
              1. The End-to-End Loop Flow
            </h2>
            <span className="text-xs text-[#52665D] dark:text-[#94ABA0] font-mono hidden sm:inline">
              Click any step to inspect technical details
            </span>
          </div>

          <div className="bg-white dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-4 sm:p-6 shadow-xs overflow-x-auto">
            <div className="min-w-[840px] flex items-center justify-between">
              {LOOP_STEPS.map((step, idx) => {
                const isSelected = activeStepIndex === idx;
                const isAI = step.actor === 'AI';
                const StepIcon = STEP_ICONS[step.iconName] || Sparkles;

                return (
                  <div key={step.id} className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setActiveStepIndex(idx)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all cursor-pointer text-center group ${
                        isSelected
                          ? 'ring-2 ring-[#2E7D5B] dark:ring-[#58C48F] bg-[#E6F1EB] dark:bg-[#143326] scale-105 shadow-xs'
                          : 'hover:bg-[#E6F1EB]/60 dark:hover:bg-[#183227]/60 opacity-85 hover:opacity-100'
                      }`}
                      aria-label={`Step ${step.number}: ${step.name} (${step.actor})`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shadow-2xs transition-transform group-hover:scale-105 ${
                          isAI
                            ? 'bg-[#2E7D5B] dark:bg-[#184E3A] text-white'
                            : 'bg-amber-600 text-white'
                        }`}
                      >
                        <StepIcon aria-hidden="true" className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-[#1F2D27] dark:text-[#ECF4EF]">
                        {step.number}. {step.name}
                      </span>
                      <span
                        className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded ${
                          isAI
                            ? 'bg-[#E6F1EB] dark:bg-[#143326] text-[#256B4C] dark:text-[#A7ECC5]'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {step.actor}
                      </span>
                    </button>
                    {idx < LOOP_STEPS.length - 1 && (
                      <div className="w-4 sm:w-6 h-[2px] bg-[#CFE4D8] dark:bg-[#1E382D] mx-1 shrink-0 self-center mb-6" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Step Spotlight Panel */}
          <div className="bg-[#E6F1EB]/70 dark:bg-[#0E1F18] rounded-2xl border-2 border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#CFE4D8] dark:border-[#1E382D]">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0 ${
                    isActiveAI ? 'bg-[#2E7D5B] dark:bg-[#184E3A]' : 'bg-amber-600'
                  }`}
                >
                  <ActiveIcon aria-hidden="true" className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#52665D] dark:text-[#94ABA0]">
                    Step {activeStep.number} of 10 · {activeStep.role}
                  </div>
                  <h3 className="text-2xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]">
                    {activeStep.name}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-xs uppercase font-mono font-bold px-3 py-1 rounded-full ${
                    isActiveAI
                      ? 'bg-[#2E7D5B] text-white dark:bg-[#184E3A] dark:text-[#A7ECC5]'
                      : 'bg-amber-600 text-white'
                  }`}
                >
                  {isActiveAI ? 'Autonomous AI Step' : 'Human Strategic Gate'}
                </span>
                <span className="text-xs text-[#52665D] dark:text-[#94ABA0] font-mono bg-white dark:bg-[#07130E] px-2.5 py-1 rounded-full border border-[#CFE4D8] dark:border-[#1E382D]">
                  {activeStep.latency}
                </span>
              </div>
            </div>

            {/* Prominent Short Description Quote */}
            <div className={`p-4 rounded-xl border-l-4 shadow-2xs ${
              isActiveAI
                ? 'bg-[#F5F9F4] dark:bg-[#143326]/60 border-[#2E7D5B] dark:border-[#58C48F] text-[#256B4C] dark:text-[#A7ECC5]'
                : 'bg-amber-50 dark:bg-amber-950/30 border-amber-600 text-amber-950 dark:text-amber-200'
            }`}>
              <span className="block text-[11px] font-mono font-bold uppercase tracking-wider mb-1 opacity-80">
                Core Step Function
              </span>
              <p className="text-sm sm:text-base font-semibold">
                {activeStep.name}: {activeStep.shortDescription || activeStep.description}
              </p>
            </div>

            <p className="text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
              {activeStep.description}
            </p>

            {/* Technical Payloads Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white dark:bg-[#07130E] border border-[#CFE4D8] dark:border-[#1E382D] space-y-1">
                <span className="text-[10px] font-mono uppercase font-bold text-[#52665D] dark:text-[#94ABA0] block">
                  Input Contract
                </span>
                <p className="text-xs text-[#1F2D27] dark:text-[#ECF4EF] font-medium">
                  {activeStep.input}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-[#07130E] border border-[#CFE4D8] dark:border-[#1E382D] space-y-1">
                <span className="text-[10px] font-mono uppercase font-bold text-[#52665D] dark:text-[#94ABA0] block">
                  Output Artifact
                </span>
                <p className="text-xs text-[#1F2D27] dark:text-[#ECF4EF] font-medium">
                  {activeStep.output}
                </p>
              </div>
            </div>

            {/* Code / Artifact Live Preview Mockup */}
            <div className="bg-[#0B1B14] rounded-xl p-4 sm:p-5 border border-[#1E382D] text-[#ECF4EF] font-mono text-xs space-y-2 overflow-x-auto shadow-inner">
              <div className="flex items-center justify-between text-[11px] text-[#94ABA0] pb-2 border-b border-[#1E382D]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#58C48F]/90" />
                  <span className="ml-1 text-[#ECF4EF] font-semibold">{activeMockup.label}</span>
                </div>
                <span className="text-[10px] text-[#94ABA0]">Live Execution Payload</span>
              </div>
              <pre className="text-[#C9DCD2] leading-relaxed text-[11px] whitespace-pre-wrap">
                {activeMockup.code}
              </pre>
            </div>

            {/* Stepper Navigation Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setActiveStepIndex((prev) => (prev > 0 ? prev - 1 : LOOP_STEPS.length - 1))}
                className="px-4 py-2 rounded-full border border-[#CFE4D8] dark:border-[#1E382D] bg-white dark:bg-[#07130E] hover:bg-[#F5F9F4] dark:hover:bg-[#143326] text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
              >
                <ChevronLeft aria-hidden="true" className="w-4 h-4" />
                <span>Previous Step</span>
              </button>
              <span className="text-xs font-mono text-[#52665D] dark:text-[#94ABA0]">
                {activeStep.number} / {LOOP_STEPS.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveStepIndex((prev) => (prev < LOOP_STEPS.length - 1 ? prev + 1 : 0))}
                className="px-4 py-2 rounded-full bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] text-xs font-semibold text-white transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
              >
                <span>Next Step</span>
                <ChevronRight aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 2. Full Connected Vertical Timeline */}
        <section aria-labelledby="vertical-timeline-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#CFE4D8] dark:border-[#1E382D]">
            <div>
              <h2 id="vertical-timeline-heading" className="text-2xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]">
                2. Detailed Vertical Timeline &amp; Descriptions
              </h2>
              <p className="text-xs text-[#52665D] dark:text-[#94ABA0] mt-0.5">
                Every step documented with inputs, outputs, latency SLAs, and governance boundaries.
              </p>
            </div>

            {/* Filter Toggle Buttons */}
            <div className="flex items-center gap-1 bg-[#E6F1EB] dark:bg-[#0E1F18] p-1 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] shrink-0">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-white dark:bg-[#143326] text-[#1F2D27] dark:text-[#ECF4EF] shadow-2xs font-bold'
                    : 'text-[#52665D] hover:text-[#1F2D27] dark:text-[#94ABA0]'
                }`}
              >
                All 10 Steps
              </button>
              <button
                type="button"
                onClick={() => setFilter('ai')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  filter === 'ai'
                    ? 'bg-[#2E7D5B] text-white shadow-2xs font-bold'
                    : 'text-[#52665D] hover:text-[#1F2D27] dark:text-[#94ABA0]'
                }`}
              >
                <Bot aria-hidden="true" className="w-3.5 h-3.5" />
                <span>AI Steps (6)</span>
              </button>
              <button
                type="button"
                onClick={() => setFilter('human')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  filter === 'human'
                    ? 'bg-amber-600 text-white shadow-2xs font-bold'
                    : 'text-[#52665D] hover:text-[#1F2D27] dark:text-[#94ABA0]'
                }`}
              >
                <User aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Human Steps (4)</span>
              </button>
            </div>
          </div>

          {/* Connected Timeline Track */}
          <div className="relative pl-6 sm:pl-10 space-y-8 before:absolute before:left-3 sm:before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-[#CFE4D8] dark:before:bg-[#1E382D]">
            {filteredSteps.map((step) => {
              const Icon = STEP_ICONS[step.iconName] || Sparkles;
              const isAI = step.actor === 'AI';
              const mockup = STEP_MOCKUPS[step.id];

              return (
                <article
                  key={step.id}
                  id={`step-${step.id}`}
                  className="relative scroll-mt-28"
                >
                  {/* Timeline Circular Step Marker */}
                  <div
                    className={`absolute -left-6 sm:-left-10 top-5 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-md border-2 border-[#F5F9F4] dark:border-[#07130E] ${
                      isAI
                        ? 'bg-[#2E7D5B] text-white dark:bg-[#184E3A]'
                        : 'bg-amber-600 text-white'
                    }`}
                  >
                    <span className="text-[10px] sm:text-xs">{step.number}</span>
                  </div>

                  {/* Step Card */}
                  <div
                    className={`bg-white dark:bg-[#0E1F18] rounded-2xl border p-6 sm:p-7 shadow-xs space-y-4 hover:shadow-md transition-shadow ${
                      isAI
                        ? 'border-[#CFE4D8] dark:border-[#1E382D]'
                        : 'border-amber-300/70 dark:border-amber-500/30'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#CFE4D8] dark:border-[#1E382D]">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-2xs ${
                            isAI ? 'bg-[#2E7D5B] dark:bg-[#184E3A]' : 'bg-amber-600'
                          }`}
                        >
                          <Icon aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                        </div>
                        <div>
                          <div className="text-[10px] font-mono uppercase tracking-wider text-[#52665D] dark:text-[#94ABA0]">
                            Step {step.number} of 10 · {step.role}
                          </div>
                          <h3 className="text-xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]">
                            {step.name}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] uppercase font-mono font-bold px-2.5 py-1 rounded-full ${
                            isAI
                              ? 'bg-[#E6F1EB] dark:bg-[#143326] text-[#256B4C] dark:text-[#A7ECC5]'
                              : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {isAI ? 'Autonomous AI' : 'Human Strategic'}
                        </span>
                        <span className="text-xs text-[#52665D] dark:text-[#94ABA0] font-mono">
                          {step.latency}
                        </span>
                      </div>
                    </div>

                    {/* Short Description Quote Callout */}
                    <div
                      className={`p-3.5 rounded-xl border-l-4 text-xs sm:text-sm font-semibold ${
                        isAI
                          ? 'bg-[#F5F9F4] dark:bg-[#143326]/50 border-[#2E7D5B] dark:border-[#58C48F] text-[#256B4C] dark:text-[#A7ECC5]'
                          : 'bg-amber-50 dark:bg-amber-950/20 border-amber-600 text-amber-950 dark:text-amber-200'
                      }`}
                    >
                      <span className="font-bold">{step.name}: </span>
                      <span className="font-medium">{step.shortDescription || step.description}</span>
                    </div>

                    {/* Detailed Body */}
                    <p className="text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                      {step.description}
                    </p>

                    {/* Technical Contracts Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="bg-[#F5F9F4] dark:bg-[#07130E] rounded-xl p-3 space-y-1 border border-[#CFE4D8] dark:border-[#1E382D]">
                        <span className="text-[9px] uppercase font-mono font-bold text-[#52665D] dark:text-[#94ABA0] block">
                          Input Contract
                        </span>
                        <p className="text-[#1F2D27] dark:text-[#ECF4EF] text-xs font-sans">
                          {step.input}
                        </p>
                      </div>
                      <div className="bg-[#F5F9F4] dark:bg-[#07130E] rounded-xl p-3 space-y-1 border border-[#CFE4D8] dark:border-[#1E382D]">
                        <span className="text-[9px] uppercase font-mono font-bold text-[#52665D] dark:text-[#94ABA0] block">
                          Output Artifact
                        </span>
                        <p className="text-[#1F2D27] dark:text-[#ECF4EF] text-xs font-sans">
                          {step.output}
                        </p>
                      </div>
                    </div>

                    {/* Artifact Snippet */}
                    {mockup && (
                      <div className="bg-[#0B1B14] rounded-xl p-3.5 border border-[#1E382D] text-[#ECF4EF] font-mono text-[11px] space-y-1.5 overflow-x-auto shadow-inner">
                        <div className="flex items-center justify-between text-[10px] text-[#94ABA0]">
                          <span>{mockup.label}</span>
                          <span className="text-[#94ABA0]/70">Payload Preview</span>
                        </div>
                        <pre className="text-[#C9DCD2] whitespace-pre-wrap">
                          {mockup.code}
                        </pre>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. Old Way vs The Markwise Loop Comparison */}
        <section aria-labelledby="loop-comparison-heading" className="space-y-4">
          <h2 id="loop-comparison-heading" className="text-2xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]">
            3. Why The Loop Matters: Broken PDF Guidelines vs. Living Loop
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* The Old Way */}
            <div className="bg-rose-50/70 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-900/50 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-rose-700 dark:text-rose-400">
                <span className="w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-900 flex items-center justify-center font-bold">✕</span>
                <span>The Broken Old Way (Static PDFs)</span>
              </div>
              <h3 className="text-lg font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]">
                Disconnected, Amnesiac &amp; Manual
              </h3>
              <ul className="space-y-2 text-xs text-[#52665D] dark:text-[#94ABA0]">
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold shrink-0 mt-0.5">•</span>
                  <span><strong>Static 80-page brand books</strong> that creators rarely open or memorize.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold shrink-0 mt-0.5">•</span>
                  <span><strong>Zero causal explanation:</strong> Reviewers leave vague comments like &quot;doesn&apos;t sound right&quot;.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold shrink-0 mt-0.5">•</span>
                  <span><strong>Zero memory:</strong> When legal corrects copy, the exact same mistake repeats next month.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold shrink-0 mt-0.5">•</span>
                  <span><strong>Staging drift:</strong> Approved drafts get silently altered in CMS before publication.</span>
                </li>
              </ul>
            </div>

            {/* The Markwise Way */}
            <div className="bg-[#E6F1EB]/70 dark:bg-[#0E1F18] border-2 border-[#A9CDB9] dark:border-[#24523E] rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[#256B4C] dark:text-[#A7ECC5]">
                <span className="w-5 h-5 rounded-full bg-white dark:bg-[#143326] flex items-center justify-center font-bold">✓</span>
                <span>The Markwise Closed-Loop (Continuous Intelligence)</span>
              </div>
              <h3 className="text-lg font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]">
                Causal, Self-Improving &amp; Cryptographically Sealed
              </h3>
              <ul className="space-y-2 text-xs text-[#52665D] dark:text-[#94ABA0]">
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5" />
                  <span><strong>Executable YAML codices:</strong> Rules run live in milliseconds against every sentence.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5" />
                  <span><strong>Causal citations:</strong> Every flag links to the statute, guideline, and Fact Vault anchor.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5" />
                  <span><strong>Correction Memory:</strong> Accepted reviews train versioned rule improvements (e.g. v2.4).</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F] shrink-0 mt-0.5" />
                  <span><strong>Immutable SHA-256 seals:</strong> Live CMS sentinel alerts within milliseconds if text drifts.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 4. Bottom Action CTA */}
        <section className="bg-white dark:bg-[#0E1F18] rounded-2xl border border-[#CFE4D8] dark:border-[#1E382D] p-8 sm:p-10 text-center space-y-4 shadow-xs">
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]">
            Ready to Deploy the 10-Step Loop to Your Brand?
          </h2>
          <p className="text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0] max-w-xl mx-auto leading-relaxed">
            Test the interactive review cockpit, inspect live causal explainability, and experience how machine scanning and human governance unite.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="px-6 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] rounded-full transition-all inline-flex items-center gap-1.5 shadow-xs"
            >
              <span>Test Interactive Sandbox</span>
              <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/trust"
              className="px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#1F2D27] dark:text-[#ECF4EF] border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#07130E] rounded-full hover:bg-[#E6F1EB] dark:hover:bg-[#143326] transition-all cursor-pointer"
            >
              <span>Security &amp; Trust Center</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
