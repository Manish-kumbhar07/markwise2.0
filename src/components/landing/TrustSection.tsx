'use client';

import Link from 'next/link';
import { ShieldCheck, Database, KeyRound, FileCheck, ArrowRight } from 'lucide-react';

const TRUST_CARDS = [
  {
    icon: ShieldCheck,
    tag: 'SOC 2 Type II Aligned',
    title: 'Isolated workspace boundaries',
    description:
      'Enterprise security architecture with strict tenant-scoped queries and full audit trails aligned with SOC 2 Trust Services Criteria.',
  },
  {
    icon: Database,
    tag: 'Zero External Training',
    title: 'Your brand data stays yours',
    description:
      'Marketing drafts, brand rules, and confidential disclosures are never used to train external or foundation models.',
  },
  {
    icon: KeyRound,
    tag: 'SAML 2.0 & RBAC',
    title: 'Enterprise SSO & role controls',
    description:
      'Seamless integration with Okta, Microsoft Entra ID, and Google Workspace with granular Reviewer, Manager, and Creator permissions.',
  },
  {
    icon: FileCheck,
    tag: 'Signed Audit Trail',
    title: 'Tamper-evident sign-offs',
    description:
      'Every approved asset receives a verifiable certificate with timestamp, reviewer identity, and cited Fact Vault evidence.',
  },
];

export function TrustSection() {
  return (
    <section
      id="trust"
      aria-label="Trust and Security"
      className="scroll-mt-24 py-20 md:py-24 bg-[#142920] dark:bg-[#091811] text-[#ECF4EF] border-y border-[#24523E] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#A7ECC5]">
              Security &amp; sovereignty
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white font-serif text-balance">
              Trusted by cautious legal and security teams.
            </h2>
            <p className="mt-3 text-base text-[#B6CFC2]">
              Built for regulated environments where content accuracy, tenant isolation, and auditability cannot be compromised.
            </p>
          </div>

          <Link
            href="/trust"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F3F31] hover:bg-[#274F3D] border border-[#346852] text-sm font-semibold text-[#ECF4EF] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Inspect Trust Center</span>
            <ArrowRight aria-hidden="true" className="w-4 h-4 text-[#A7ECC5]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TRUST_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-[#1A3529] dark:bg-[#0E1F18] rounded-2xl border border-[#2C5644] dark:border-[#1E382D] p-6 sm:p-7 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#11261D] dark:bg-[#143326] text-[#A7ECC5] flex items-center justify-center border border-[#2C5644] dark:border-[#24523E] shrink-0">
                  <Icon aria-hidden="true" className="w-5 h-5 stroke-[2]" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-mono text-[#A7ECC5] block">
                    {card.tag}
                  </span>
                  <h3 className="text-lg font-bold text-white font-serif">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#B6CFC2] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compliance Summary Bar */}
        <div className="pt-6 border-t border-[#24523E] flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#B6CFC2]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>SOC 2 Aligned</span>
            <span aria-hidden="true" className="text-[#58C48F]">·</span>
            <span>Zero Model Training</span>
            <span aria-hidden="true" className="text-[#58C48F]">·</span>
            <span>SAML 2.0 SSO</span>
            <span aria-hidden="true" className="text-[#58C48F]">·</span>
            <span>Exportable Audit Certificates</span>
          </div>
          <Link
            href="/trust"
            className="text-[#A7ECC5] hover:underline underline-offset-4 font-semibold"
          >
            Read Security Architecture &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
