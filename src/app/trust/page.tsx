'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Shield,
  Database,
  Sparkles,
  History,
  Lock,
  ArrowLeft,
  ArrowRight,
  Mail,
  Users,
  EyeOff,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const SECTIONS = [
  { id: 'data-privacy', title: 'Data Handling & Privacy', icon: Database },
  { id: 'ai-usage', title: 'AI Usage & Transparency', icon: Sparkles },
  { id: 'audit-logging', title: 'Audit Logging', icon: History },
  { id: 'permissions-compliance', title: 'Permissions & Compliance', icon: Lock },
] as const;

export default function TrustCenterPage() {
  const [activeSection, setActiveSection] = useState<string>('data-privacy');

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 160;
      for (const section of SECTIONS) {
        const element = document.getElementById(section.id);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F9F4] dark:bg-[#07130E] text-[#1F2D27] dark:text-[#ECF4EF] transition-colors duration-200 font-sans">
      {/* Top Header Bar */}
      <header className="border-b border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/90 dark:bg-[#07130E]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:ring-offset-2"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <span className="text-[#CFE4D8] dark:text-[#1E382D]" aria-hidden="true">|</span>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white dark:text-[#ECF4EF] flex items-center justify-center">
                <Shield aria-hidden="true" className="w-4 h-4" />
              </div>
              <span className="font-serif font-bold text-base tracking-tight">
                Markwise Trust Center
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 h-10 text-sm font-semibold text-white bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] rounded-lg transition-colors inline-flex items-center gap-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:ring-offset-2"
            >
              <span>Start free review</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Document Layout: Sticky Left Sidebar + Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Left Navigation Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 shadow-sm space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#256B4C] dark:text-[#A7ECC5] block">
                  Security architecture
                </span>
                <h2 className="text-lg font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                  Trust Center Navigation
                </h2>
                <p className="text-sm text-[#52665D] dark:text-[#94ABA0]">
                  How Markwise protects your data, governs AI outputs, and logs every approval.
                </p>
              </div>

              <nav
                aria-label="Trust Center Sections"
                className="space-y-1 pt-3 border-t border-[#CFE4D8] dark:border-[#1E382D]"
              >
                {SECTIONS.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === sec.id;
                  return (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      onClick={() => setActiveSection(sec.id)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:ring-offset-2 ${
                        isActive
                          ? 'bg-[#2E7D5B] dark:bg-[#184E3A] text-white'
                          : 'text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] hover:bg-[#F5F9F4] dark:hover:bg-[#07130E]'
                      }`}
                    >
                      <Icon aria-hidden="true" className="w-4 h-4 shrink-0" />
                      <span>{sec.title}</span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Right Column: Trust Documentation */}
          <main id="main-content" className="lg:col-span-8 space-y-10">
            {/* Document Hero */}
            <div className="bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 shadow-sm space-y-4">
              <Badge variant="success">Enterprise-Grade Security</Badge>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                Enterprise Trust &amp; Security
              </h1>
              <p className="text-base text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                Markwise is built for regulated marketing, legal, and compliance teams. Below is our transparent architecture for data privacy, AI usage, audit logging, and access control.
              </p>
            </div>

            {/* 1. Data Handling & Privacy */}
            <section
              id="data-privacy"
              aria-labelledby="heading-data-privacy"
              className="scroll-mt-24 bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E6F1EB] dark:bg-[#07130E] text-[#2E7D5B] dark:text-[#A7ECC5] flex items-center justify-center border border-[#CFE4D8] dark:border-[#1E382D]">
                  <Database aria-hidden="true" className="w-5 h-5" />
                </div>
                <h2
                  id="heading-data-privacy"
                  className="text-2xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]"
                >
                  Data Handling &amp; Privacy
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E]/70 space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-base text-[#1F2D27] dark:text-[#ECF4EF]">
                    <EyeOff aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
                    <span>Zero Model Training</span>
                  </div>
                  <p className="text-sm text-[#52665D] dark:text-[#94ABA0]">
                    We do not train foundation models on your data. Your brand rules, drafts, and Fact Vault evidence remain strictly yours.
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E]/70 space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-base text-[#1F2D27] dark:text-[#ECF4EF]">
                    <Database aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
                    <span>Workspace Isolation</span>
                  </div>
                  <p className="text-sm text-[#52665D] dark:text-[#94ABA0]">
                    Every tenant has an isolated PostgreSQL schema. Workspace queries are strictly scoped to authenticated tenant boundaries.
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E]/70 space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-base text-[#1F2D27] dark:text-[#ECF4EF]">
                    <Lock aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
                    <span>PII Redaction</span>
                  </div>
                  <p className="text-sm text-[#52665D] dark:text-[#94ABA0]">
                    Personal data is redacted before reaching the AI model, ensuring sensitive customer identifiers never leave your secure boundary.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. AI Usage & Transparency */}
            <section
              id="ai-usage"
              aria-labelledby="heading-ai-usage"
              className="scroll-mt-24 bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E6F1EB] dark:bg-[#07130E] text-[#2E7D5B] dark:text-[#A7ECC5] flex items-center justify-center border border-[#CFE4D8] dark:border-[#1E382D]">
                  <Sparkles aria-hidden="true" className="w-5 h-5" />
                </div>
                <h2
                  id="heading-ai-usage"
                  className="text-2xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]"
                >
                  AI Usage &amp; Transparency
                </h2>
              </div>

              <div className="space-y-2 text-sm sm:text-base text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                <p>
                  <strong className="text-[#1F2D27] dark:text-[#ECF4EF]">Powered by Google Gemini:</strong>{' '}
                  Markwise uses Google Gemini for deterministic policy evaluation and structured claim analysis against your workspace rulebook.
                </p>
                <p>
                  <strong className="text-[#1F2D27] dark:text-[#ECF4EF]">AI recommends. Humans decide.</strong>{' '}
                  No copy is ever auto-published or silently altered. Every flagged claim requires explicit human acceptance, editing, or override.
                </p>
              </div>

              {/* Side-by-Side Comparison: AI Suggestion vs Verified Evidence */}
              <div className="space-y-3 pt-2">
                <h3 className="text-base font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                  AI Suggestion vs. Verified Evidence
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-5 space-y-3">
                    <Badge variant="warning">AI Suggestion</Badge>
                    <p className="text-sm font-medium text-[#1F2D27] dark:text-[#ECF4EF]">
                      Generated by Gemini. Requires human review.
                    </p>
                    <p className="text-sm text-[#52665D] dark:text-[#94ABA0]">
                      Proposed rewrites and severity flags are advisory signals based on your brand rules. A reviewer must approve before publication.
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#2E7D5B]/40 bg-[#E6F1EB]/60 dark:bg-[#143326]/50 p-5 space-y-3">
                    <Badge variant="success">Verified Evidence</Badge>
                    <p className="text-sm font-medium text-[#1F2D27] dark:text-[#ECF4EF]">
                      Linked to an approved Fact Vault entry with a verified source.
                    </p>
                    <p className="text-sm text-[#52665D] dark:text-[#94ABA0]">
                      Grounded in human-approved documentation, expiration dates, and primary source citations stored in your workspace Fact Vault.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. Audit Logging */}
            <section
              id="audit-logging"
              aria-labelledby="heading-audit-logging"
              className="scroll-mt-24 bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E6F1EB] dark:bg-[#07130E] text-[#2E7D5B] dark:text-[#A7ECC5] flex items-center justify-center border border-[#CFE4D8] dark:border-[#1E382D]">
                  <History aria-hidden="true" className="w-5 h-5" />
                </div>
                <h2
                  id="heading-audit-logging"
                  className="text-2xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]"
                >
                  Audit Logging
                </h2>
              </div>

              <p className="text-sm sm:text-base text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                Every decision, override, and rule change is logged with timestamp, user ID, and reason—giving legal and compliance teams a complete, tamper-evident record.
              </p>

              {/* Visual Audit Log Entry Example */}
              <div className="rounded-lg border border-[#1E382D] bg-[#0B1B14] text-[#ECF4EF] p-5 font-mono text-xs sm:text-sm space-y-2 overflow-x-auto">
                <div className="flex items-center justify-between text-[#94ABA0] border-b border-[#1E382D] pb-2">
                  <span>AUDIT_LOG_ENTRY #8842</span>
                  <span className="text-[#58C48F]">VERIFIED</span>
                </div>
                <div><span className="text-[#94ABA0]">timestamp:</span> 2026-11-27T14:22:09Z</div>
                <div><span className="text-[#94ABA0]">user_id:</span> usr_94a1c8 (Compliance Reviewer)</div>
                <div><span className="text-[#94ABA0]">action:</span> ISSUE_ACCEPTED_AND_RULE_UPDATED</div>
                <div><span className="text-[#94ABA0]">rule_ref:</span> BR-014 v1 → v2</div>
                <div>
                  <span className="text-[#94ABA0]">reason:</span> &quot;Replaced unverified superlative with approved Fact Vault benchmark.&quot;
                </div>
              </div>
            </section>

            {/* 4. Permissions & Compliance */}
            <section
              id="permissions-compliance"
              aria-labelledby="heading-permissions"
              className="scroll-mt-24 bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E6F1EB] dark:bg-[#07130E] text-[#2E7D5B] dark:text-[#A7ECC5] flex items-center justify-center border border-[#CFE4D8] dark:border-[#1E382D]">
                  <Users aria-hidden="true" className="w-5 h-5" />
                </div>
                <h2
                  id="heading-permissions"
                  className="text-2xl font-bold font-serif text-[#1F2D27] dark:text-[#ECF4EF]"
                >
                  Permissions &amp; Compliance
                </h2>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E]/70 space-y-1">
                  <h3 className="text-base font-bold text-[#1F2D27] dark:text-[#ECF4EF]">
                    Role-Based Access Control (RBAC)
                  </h3>
                  <p className="text-sm text-[#52665D] dark:text-[#94ABA0]">
                    Granular permissions across <strong>Admins, Brand Managers, Reviewers, Creators</strong> so only authorized reviewers can approve high-risk claims or modify brand rules.
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E]/70 space-y-1">
                  <h3 className="text-base font-bold text-[#1F2D27] dark:text-[#ECF4EF]">
                    Regulatory Compliance Support
                  </h3>
                  <p className="text-sm text-[#52665D] dark:text-[#94ABA0]">
                    Designed for SOC 2, GDPR, and HIPAA-aligned workflows with workspace isolation, audit trails, and zero external model training.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a href="mailto:security@markwise.ai">
                  <Button variant="primary">
                    <Mail aria-hidden="true" className="w-4 h-4" />
                    <span>Contact Security Team</span>
                  </Button>
                </a>
                <Link
                  href="/docs"
                  className="text-sm font-semibold text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] underline underline-offset-4"
                >
                  Read Architecture Documentation
                </Link>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
