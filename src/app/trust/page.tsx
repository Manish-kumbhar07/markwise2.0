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
    <div className="min-h-screen bg-[#F2F4F4] dark:bg-[#06141B] text-[#06141B] dark:text-[#CCD0CE] transition-colors duration-200 font-sans">
      {/* Top Header Bar */}
      <header className="border-b border-[#CCD0CE] dark:border-[#253745] bg-[#E5E9E9]/90 dark:bg-[#11212D]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-white transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <span className="text-[#CCD0CE] dark:text-[#253745]" aria-hidden="true">|</span>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#11212D] border border-[#253745] text-[#CCD0CE] flex items-center justify-center">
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
              className="px-4 py-2 h-10 text-sm font-semibold text-white bg-[#E85D3F] hover:bg-[#D44D30] rounded-lg transition-colors inline-flex items-center gap-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2"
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
            <div className="bg-white dark:bg-[#11212D] rounded-lg border border-[#CCD0CE] dark:border-[#253745] p-6 shadow-sm space-y-4">
              <div className="space-y-1">
                <span className="text-sm font-semibold text-[#E85D3F] block">
                  Security architecture
                </span>
                <h2 className="text-lg font-bold text-[#06141B] dark:text-[#CCD0CE] font-serif">
                  Trust Center Navigation
                </h2>
                <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
                  How Markwise protects your data, governs AI outputs, and logs every approval.
                </p>
              </div>

              <nav
                aria-label="Trust Center Sections"
                className="space-y-1 pt-3 border-t border-[#CCD0CE] dark:border-[#253745]"
              >
                {SECTIONS.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === sec.id;
                  return (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      onClick={() => setActiveSection(sec.id)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2 ${
                        isActive
                          ? 'bg-[#5B7C67] text-white'
                          : 'text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-white hover:bg-[#F2F4F4] dark:hover:bg-[#06141B]'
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
            <div className="bg-white dark:bg-[#11212D] rounded-lg border border-[#CCD0CE] dark:border-[#253745] p-6 sm:p-8 shadow-sm space-y-4">
              <Badge variant="success">Enterprise-Grade Security</Badge>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#06141B] dark:text-white font-serif">
                Enterprise Trust &amp; Security
              </h1>
              <p className="text-base text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed">
                Markwise is built for regulated marketing, legal, and compliance teams. Below is our transparent architecture for data privacy, AI usage, audit logging, and access control.
              </p>
            </div>

            {/* 1. Data Handling & Privacy */}
            <section
              id="data-privacy"
              aria-labelledby="heading-data-privacy"
              className="scroll-mt-24 bg-white dark:bg-[#11212D] rounded-lg border border-[#CCD0CE] dark:border-[#253745] p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E5E9E9] dark:bg-[#06141B] text-[#11212D] dark:text-[#CCD0CE] flex items-center justify-center border border-[#CCD0CE] dark:border-[#253745]">
                  <Database aria-hidden="true" className="w-5 h-5" />
                </div>
                <h2
                  id="heading-data-privacy"
                  className="text-2xl font-bold font-serif text-[#06141B] dark:text-white"
                >
                  Data Handling &amp; Privacy
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 rounded-lg border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4]/60 dark:bg-[#06141B]/60 space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-base text-[#06141B] dark:text-white">
                    <EyeOff aria-hidden="true" className="w-4 h-4 text-[#E85D3F]" />
                    <span>Zero Model Training</span>
                  </div>
                  <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
                    We do not train foundation models on your data. Your brand rules, drafts, and Fact Vault evidence remain strictly yours.
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4]/60 dark:bg-[#06141B]/60 space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-base text-[#06141B] dark:text-white">
                    <Database aria-hidden="true" className="w-4 h-4 text-[#5B7C67]" />
                    <span>Workspace Isolation</span>
                  </div>
                  <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
                    Every tenant has an isolated PostgreSQL schema. Workspace queries are strictly scoped to authenticated tenant boundaries.
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4]/60 dark:bg-[#06141B]/60 space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-base text-[#06141B] dark:text-white">
                    <Lock aria-hidden="true" className="w-4 h-4 text-[#4A5C6A] dark:text-[#9BA8AB]" />
                    <span>PII Redaction</span>
                  </div>
                  <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
                    Personal data is redacted before reaching the AI model, ensuring sensitive customer identifiers never leave your secure boundary.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. AI Usage & Transparency */}
            <section
              id="ai-usage"
              aria-labelledby="heading-ai-usage"
              className="scroll-mt-24 bg-white dark:bg-[#11212D] rounded-lg border border-[#CCD0CE] dark:border-[#253745] p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E5E9E9] dark:bg-[#06141B] text-[#11212D] dark:text-[#CCD0CE] flex items-center justify-center border border-[#CCD0CE] dark:border-[#253745]">
                  <Sparkles aria-hidden="true" className="w-5 h-5" />
                </div>
                <h2
                  id="heading-ai-usage"
                  className="text-2xl font-bold font-serif text-[#06141B] dark:text-white"
                >
                  AI Usage &amp; Transparency
                </h2>
              </div>

              <div className="space-y-2 text-sm sm:text-base text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed">
                <p>
                  <strong className="text-[#06141B] dark:text-white">Powered by Google Gemini:</strong>{' '}
                  Markwise uses Google Gemini for deterministic policy evaluation and structured claim analysis against your workspace rulebook.
                </p>
                <p>
                  <strong className="text-[#06141B] dark:text-white">AI recommends. Humans decide.</strong>{' '}
                  No copy is ever auto-published or silently altered. Every flagged claim requires explicit human acceptance, editing, or override.
                </p>
              </div>

              {/* Side-by-Side Comparison: AI Suggestion vs Verified Evidence */}
              <div className="space-y-3 pt-2">
                <h3 className="text-base font-bold text-[#06141B] dark:text-white font-serif">
                  AI Suggestion vs. Verified Evidence
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-5 space-y-3">
                    <Badge variant="warning">AI Suggestion</Badge>
                    <p className="text-sm font-medium text-[#06141B] dark:text-white">
                      Generated by Gemini. Requires human review.
                    </p>
                    <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
                      Proposed rewrites and severity flags are advisory signals based on your brand rules. A reviewer must approve before publication.
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-5 space-y-3">
                    <Badge variant="success">Verified Evidence</Badge>
                    <p className="text-sm font-medium text-[#06141B] dark:text-white">
                      Linked to an approved Fact Vault entry with a verified source.
                    </p>
                    <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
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
              className="scroll-mt-24 bg-white dark:bg-[#11212D] rounded-lg border border-[#CCD0CE] dark:border-[#253745] p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E5E9E9] dark:bg-[#06141B] text-[#11212D] dark:text-[#CCD0CE] flex items-center justify-center border border-[#CCD0CE] dark:border-[#253745]">
                  <History aria-hidden="true" className="w-5 h-5" />
                </div>
                <h2
                  id="heading-audit-logging"
                  className="text-2xl font-bold font-serif text-[#06141B] dark:text-white"
                >
                  Audit Logging
                </h2>
              </div>

              <p className="text-sm sm:text-base text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed">
                Every decision, override, and rule change is logged with timestamp, user ID, and reason—giving legal and compliance teams a complete, tamper-evident record.
              </p>

              {/* Visual Audit Log Entry Example */}
              <div className="rounded-lg border border-[#CCD0CE] dark:border-[#253745] bg-[#06141B] text-[#CCD0CE] p-5 font-mono text-xs sm:text-sm space-y-2 overflow-x-auto">
                <div className="flex items-center justify-between text-[#9BA8AB] border-b border-[#253745] pb-2">
                  <span>AUDIT_LOG_ENTRY #8842</span>
                  <span className="text-emerald-400">VERIFIED</span>
                </div>
                <div><span className="text-[#9BA8AB]">timestamp:</span> 2026-11-27T14:22:09Z</div>
                <div><span className="text-[#9BA8AB]">user_id:</span> usr_94a1c8 (Compliance Reviewer)</div>
                <div><span className="text-[#9BA8AB]">action:</span> ISSUE_ACCEPTED_AND_RULE_UPDATED</div>
                <div><span className="text-[#9BA8AB]">rule_ref:</span> BR-014 v1 → v2</div>
                <div>
                  <span className="text-[#9BA8AB]">reason:</span> &quot;Replaced unverified superlative with approved Fact Vault benchmark.&quot;
                </div>
              </div>
            </section>

            {/* 4. Permissions & Compliance */}
            <section
              id="permissions-compliance"
              aria-labelledby="heading-permissions"
              className="scroll-mt-24 bg-white dark:bg-[#11212D] rounded-lg border border-[#CCD0CE] dark:border-[#253745] p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#E5E9E9] dark:bg-[#06141B] text-[#11212D] dark:text-[#CCD0CE] flex items-center justify-center border border-[#CCD0CE] dark:border-[#253745]">
                  <Users aria-hidden="true" className="w-5 h-5" />
                </div>
                <h2
                  id="heading-permissions"
                  className="text-2xl font-bold font-serif text-[#06141B] dark:text-white"
                >
                  Permissions &amp; Compliance
                </h2>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-lg border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4]/60 dark:bg-[#06141B]/60 space-y-1">
                  <h3 className="text-base font-bold text-[#06141B] dark:text-white">
                    Role-Based Access Control (RBAC)
                  </h3>
                  <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
                    Granular permissions across <strong>Admins, Brand Managers, Reviewers, Creators</strong> so only authorized reviewers can approve high-risk claims or modify brand rules.
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4]/60 dark:bg-[#06141B]/60 space-y-1">
                  <h3 className="text-base font-bold text-[#06141B] dark:text-white">
                    Regulatory Compliance Support
                  </h3>
                  <p className="text-sm text-[#4A5C6A] dark:text-[#9BA8AB]">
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
                  className="text-sm font-semibold text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-white underline underline-offset-4"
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
