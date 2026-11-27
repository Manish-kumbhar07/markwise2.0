'use client';

import { ShieldCheck, Database, KeyRound, FileCheck } from 'lucide-react';

const TRUST_CARDS = [
  {
    icon: ShieldCheck,
    title: 'SOC 2 Aligned Controls',
    description:
      'Enterprise security architecture, strict workspace isolation, and full audit trails aligned with SOC 2 Trust Services Criteria.',
  },
  {
    icon: Database,
    title: 'Zero LLM Training',
    description:
      'Your marketing drafts, brand rules, and confidential disclosures are never used to train external or foundation models.',
  },
  {
    icon: KeyRound,
    title: 'Enterprise SSO & SCIM',
    description:
      'Seamless integration with Okta, Microsoft Entra ID, and Google Workspace SAML 2.0 with role-based access control.',
  },
  {
    icon: FileCheck,
    title: 'Tamper-Evident Sign-Offs',
    description:
      'Every approved asset receives a verifiable approval record so legal and compliance teams know exactly what was cleared.',
  },
];

export function TrustSection() {
  return (
    <section
      id="trust"
      aria-label="Trust and Security"
      className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#4A5C6A] dark:text-[#9BA8AB]">
          Security &amp; Sovereignty
        </span>
        <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#06141B] dark:text-[#CCD0CE] font-serif">
          Trusted by cautious legal and security teams.
        </h2>
        <p className="mt-3 text-base text-[#4A5C6A] dark:text-[#9BA8AB]">
          Built for regulated environments where content accuracy and data privacy cannot be compromised.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {TRUST_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white dark:bg-[#11212D] rounded-2xl border border-[#CCD0CE] dark:border-[#253745] p-6 shadow-xs"
            >
              <div className="w-10 h-10 rounded-xl bg-[#E5E9E9] dark:bg-[#06141B] text-[#253745] dark:text-[#CCD0CE] flex items-center justify-center mb-4 border border-[#CCD0CE] dark:border-[#253745]">
                <Icon aria-hidden="true" className="w-5 h-5 stroke-[2]" />
              </div>
              <h3 className="text-base font-bold text-[#06141B] dark:text-[#CCD0CE] font-serif mb-2">
                {card.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
