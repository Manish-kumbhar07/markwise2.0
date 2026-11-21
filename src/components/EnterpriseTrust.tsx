import { ShieldCheck, Lock, KeyRound, Database, FileCheck } from 'lucide-react';

export function EnterpriseTrust() {
  const trustCards = [
    {
      icon: ShieldCheck,
      title: 'Designed for SOC 2 Compliance',
      description: 'Enterprise security architecture, data isolation, and comprehensive audit trails aligned with SOC 2 Trust Services Criteria.',
    },
    {
      icon: Database,
      title: 'Zero LLM Training Guarantee',
      description: 'Your enterprise marketing copy, brand codices, and confidential disclosures are never utilized to train foundation models.',
    },
    {
      icon: KeyRound,
      title: 'Enterprise SSO & SCIM',
      description: 'Seamless integration with Okta, Microsoft Entra ID / Azure AD, and Google Workspace SAML 2.0 with auto-provisioning.',
    },
    {
      icon: FileCheck,
      title: 'Immutable Cryptographic Seals',
      description: 'Every approved piece of collateral receives an immutable verification token ensuring zero unauthorized post-signoff tampering.',
    },
  ];

  return (
    <section className="py-16 md:py-24 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-xs uppercase tracking-widest font-semibold text-[#253745] mb-2">
            Enterprise Security & Sovereignty
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#06141B] font-inter">
            Trusted by the most cautious legal teams.
          </h2>
          <p className="mt-3 text-base text-[#4A5C6A]">
            Built from the ground up for strict regulatory environments where content accuracy and data sovereignty cannot be compromised.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl border border-[#CCD0CE] p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#E5E9E9] text-[#253745] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 stroke-[2]" />
                  </div>
                  <h3 className="text-base font-bold text-[#06141B] font-inter mb-2">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#4A5C6A] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Founder Architecture Statement / Proof Quote */}
        <div className="mt-12 bg-[#FFFFFF] dark:bg-white/5 border border-[#CCD0CE] dark:border-[#253745] rounded-2xl p-7 sm:p-10 max-w-4xl mx-auto shadow-xs">
          <blockquote className="text-base sm:text-lg text-[#06141B] dark:text-[#F2F4F4] font-normal leading-relaxed text-center italic">
            &ldquo;Markwise was built to solve a real enterprise problem: moving brand governance from static PDFs to living, executable code. The interactive sandbox you see above is the exact workflow we deployed to production.&rdquo;
          </blockquote>
          <div className="mt-6 flex flex-col items-center justify-center text-center">
            <div className="w-11 h-11 rounded-full bg-[#11212D] text-white flex items-center justify-center font-bold text-sm shadow-2xs mb-2 border-2 border-[#4A5C6A]/40">
              MK
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#06141B] dark:text-white">
                Manish Kumbhar
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider font-semibold bg-[#11212D]/10 dark:bg-white/10 text-[#11212D] dark:text-[#CBD5C0] px-2 py-0.5 rounded border border-[#11212D]/20 dark:border-white/20">
                Creator
              </span>
            </div>
            <span className="text-xs text-[#4A5C6A] dark:text-[#CBD5C0] mt-0.5">
              Creator of Markwise
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
