'use client';

import { Check, X, Shield, Sparkles } from 'lucide-react';

interface ComparisonRow {
  feature: string;
  generic: { ok: boolean; label: string; note: string };
  markwise: { ok: boolean; label: string; note: string };
}

const ROWS: ComparisonRow[] = [
  {
    feature: 'Flags Issues',
    generic: {
      ok: true,
      label: 'Partial',
      note: 'Basic keyword alerts & inconsistent prompt responses',
    },
    markwise: {
      ok: true,
      label: 'Yes',
      note: 'Scans drafts directly against your active workspace Brand Rules engine',
    },
  },
  {
    feature: 'Explains Why',
    generic: {
      ok: false,
      label: 'No',
      note: 'Black-box rewrites with no rule citations or compliance rationale',
    },
    markwise: {
      ok: true,
      label: 'Yes (Rule citation)',
      note: 'Causal reasoning citing exact workspace rules, versions, and severity tiers',
    },
  },
  {
    feature: 'Links Evidence',
    generic: {
      ok: false,
      label: 'No',
      note: 'Frequent hallucinations with zero verifiable proof anchors',
    },
    markwise: {
      ok: true,
      label: 'Yes (Fact Vault)',
      note: 'Fact Vault anchors claims to audited, unexpired evidence sources',
    },
  },
  {
    feature: 'Learns from Corrections',
    generic: {
      ok: false,
      label: 'No',
      note: 'Feedback is lost in session chat logs; zero organizational memory',
    },
    markwise: {
      ok: true,
      label: 'Yes (Correction Memory)',
      note: 'Correction Memory turns accepted fixes into versioned brand guidance',
    },
  },
  {
    feature: 'Audit Trail',
    generic: {
      ok: false,
      label: 'No',
      note: 'Untraceable prompts with no approval workflow or persistent history',
    },
    markwise: {
      ok: true,
      label: 'Yes (Prisma history)',
      note: 'Persistent Prisma history tracking every draft, issue, fix, and approval sign-off',
    },
  },
];

export function ComparisonTable() {
  return (
    <div className="w-full space-y-6">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-forest/10 dark:bg-white/10 text-brand-forest dark:text-brand-ivory border border-brand-forest/20 dark:border-white/20">
          <Shield aria-hidden="true" className="w-3.5 h-3.5 text-brand-coral" />
          <span>Why Markwise vs. ChatGPT</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-brand-ink dark:text-brand-ivory font-serif">
          Markwise vs. ChatGPT &amp; Generic AI
        </h2>
        <p className="text-xs sm:text-sm text-brand-muted dark:text-zinc-300 max-w-2xl mx-auto">
          Generic chat models generate persuasive copy without accountability. Markwise enforces your rules, cites verified evidence, and records every approval in Prisma history.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-border dark:border-[#235A4A] bg-white dark:bg-brand-forest/40 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="border-b border-brand-border dark:border-[#235A4A] bg-brand-cream dark:bg-brand-forest-dark">
                <th className="py-4 px-5 text-xs font-bold text-brand-muted dark:text-zinc-300 uppercase tracking-wider w-1/3">
                  Governance Capability
                </th>
                <th className="py-4 px-5 text-xs font-bold text-brand-subtle dark:text-zinc-300 uppercase tracking-wider w-1/3 text-center">
                  ChatGPT &amp; Generic AI
                  <span className="block text-[10px] font-normal text-brand-subtle normal-case mt-0.5">
                    (ChatGPT, Copilot, Jasper)
                  </span>
                </th>
                <th className="py-4 px-5 text-xs font-bold text-brand-forest dark:text-emerald-300 uppercase tracking-wider w-1/3 text-center bg-brand-forest/10 dark:bg-brand-forest/70 border-l border-r border-brand-border-dark dark:border-[#235A4A]">
                  <div className="flex items-center justify-center gap-1">
                    <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-brand-coral" />
                    <span>Markwise</span>
                  </div>
                  <span className="block text-[10px] font-mono text-emerald-800 dark:text-emerald-300 font-semibold normal-case mt-0.5">
                    Brand Governance System
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/80 dark:divide-[#235A4A]/60 text-xs sm:text-sm">
              {ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-brand-cream/50 dark:hover:bg-white/5 transition-colors">
                  <td className="py-4 px-5 font-semibold text-brand-ink dark:text-brand-ivory">
                    <span className="block text-sm">{row.feature}</span>
                  </td>

                  <td className="py-4 px-5 text-center">
                    <div className="flex flex-col items-center justify-center gap-1">
                      {row.generic.ok ? (
                        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-bold text-xs border border-amber-200 dark:border-amber-800">
                          <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>{row.generic.label}</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-bold text-xs border border-rose-200 dark:border-rose-900">
                          <X aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>{row.generic.label}</span>
                        </div>
                      )}
                      <span className="text-[11px] text-brand-muted dark:text-zinc-300 max-w-[190px] leading-tight mt-0.5">
                        {row.generic.note}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-5 text-center bg-brand-forest/5 dark:bg-brand-forest/70 border-l border-r border-brand-border-dark dark:border-[#235A4A]">
                    <div className="flex flex-col items-center justify-center gap-1">
                      <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-brand-forest-light dark:bg-emerald-600 text-white font-bold text-xs shadow-2xs">
                        <Check aria-hidden="true" className="w-3.5 h-3.5 stroke-[3]" />
                        <span>{row.markwise.label}</span>
                      </div>
                      <span className="text-[11px] text-brand-forest-dark dark:text-emerald-200 font-medium max-w-[220px] leading-tight mt-0.5">
                        {row.markwise.note}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-brand-cream dark:bg-brand-forest-dark border-t border-brand-border dark:border-[#235A4A] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-muted dark:text-zinc-300">
          <span className="font-medium text-center sm:text-left">
            Built for brand, marketing, and compliance teams who need traceable pre-publish review.
          </span>
          <span className="text-emerald-700 dark:text-emerald-300 font-mono font-semibold text-[11px]">
            Rule Citations · Fact Vault · Prisma History
          </span>
        </div>
      </div>
    </div>
  );
}
