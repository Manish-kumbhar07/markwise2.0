'use client';

import { ShieldCheck, Database, KeyRound, FileCheck } from 'lucide-react';

const TRUST_CARDS = [
  {
    icon: ShieldCheck,
    title: 'SOC 2 aligned controls',
    description:
      'Enterprise security architecture, strict workspace isolation, and full audit trails aligned with SOC 2 Trust Services Criteria.',
  },
  {
    icon: Database,
    title: 'Zero LLM training',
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
    title: 'Tamper-evident sign-offs',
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
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-[#256B4C] dark:text-[#A7ECC5]">
          Security &amp; sovereignty
        </span>
        <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
          Trusted by cautious legal and security teams.
        </h2>
        <p className="mt-3 text-base text-[#52665D] dark:text-[#94ABA0]">
          Built for regulated environments where content accuracy and data privacy cannot be compromised.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {TRUST_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white dark:bg-[#0E1F18] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] p-6 shadow-sm"
            >
              <div className="w-10 h-10 rounded-lg bg-[#E6F1EB] dark:bg-[#143326] text-[#2E7D5B] dark:text-[#A7ECC5] flex items-center justify-center mb-4 border border-[#CFE4D8] dark:border-[#24523E]">
                <Icon aria-hidden="true" className="w-5 h-5 stroke-[2]" />
              </div>
              <h3 className="text-base font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif mb-2">
                {card.title}
              </h3>
              <p className="text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
