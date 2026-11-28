import { useState } from 'react';
import { X, BookOpen, Code2, Shield, GitBranch, Terminal } from 'lucide-react';

interface DocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DocsModal({ isOpen, onClose }: DocsModalProps) {
  const [activeTab, setActiveTab] = useState<'architecture' | 'rules' | 'api'>('architecture');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="docs-title"
    >
      <div className="bg-[#FFFFFF] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 my-6 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#CFE4D8] dark:border-[#1E382D] pb-4 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 id="docs-title" className="text-xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
                Markwise Enterprise Documentation
              </h3>
              <p className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                Architecture, Living Rule Schemas, and CI/CD Integrations
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] hover:bg-[#E6F1EB] dark:hover:bg-[#142920] transition-colors"
            aria-label="Close documentation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 pt-4 border-b border-[#CFE4D8] dark:border-[#1E382D] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('architecture')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'architecture'
                ? 'border-[#2E7D5B] dark:border-[#58C48F] text-[#2E7D5B] dark:text-[#58C48F]'
                : 'border-transparent text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF]'
            }`}
          >
            The 10-Step Loop
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'rules'
                ? 'border-[#2E7D5B] dark:border-[#58C48F] text-[#2E7D5B] dark:text-[#58C48F]'
                : 'border-transparent text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF]'
            }`}
          >
            Living Rule Syntax
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('api')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'api'
                ? 'border-[#2E7D5B] dark:border-[#58C48F] text-[#2E7D5B] dark:text-[#58C48F]'
                : 'border-transparent text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF]'
            }`}
          >
            API & CI/CD
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto py-5 space-y-4 text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed pr-1">
          {activeTab === 'architecture' && (
            <div className="space-y-4">
              <h4 className="font-bold text-[#1F2D27] dark:text-[#ECF4EF] text-base">
                How Markwise Unifies AI Verification & Human Judgment
              </h4>
              <p>
                Traditional brand guidelines fail because they are static documents disconnected from production workflows. Markwise implements a closed-loop pipeline where:
              </p>
              <div className="bg-[#F5F9F4] dark:bg-[#07130E] p-4 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] space-y-2">
                <div className="flex items-center gap-2 font-semibold text-[#2E7D5B] dark:text-[#58C48F]">
                  <span className="w-2 h-2 rounded-full bg-[#2E7D5B] dark:bg-[#58C48F]" />
                  <span>Autonomous AI Processing (Steps 2, 3, 5, 7, 8, 9)</span>
                </div>
                <p className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                  Handles high-throughput semantic evaluation, cross-referencing claims against evidence indices, generating causal explanations, and monitoring live digital footprints.
                </p>
              </div>
              <div className="bg-[#F5F9F4] dark:bg-[#07130E] p-4 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] space-y-2">
                <div className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
                  <span className="w-2 h-2 rounded-full bg-amber-600 dark:bg-amber-400" />
                  <span>Human Strategic Governance (Steps 1, 4, 6, 10)</span>
                </div>
                <p className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                  Creators author content, brand editors approve nuanced phrasing, legal sign-offs apply cryptographic locks, and policy leads version company-wide standards.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="space-y-3">
              <h4 className="font-bold text-[#1F2D27] dark:text-[#ECF4EF] text-base">
                Living Rule Definition (YAML Specification)
              </h4>
              <p>
                Rules are stored in version control (Git-compatible) and evolve as brand stewards approve or reject edge cases:
              </p>
              <pre className="p-4 bg-[#07130E] text-[#ECF4EF] border border-[#1E382D] rounded-xl font-mono text-xs overflow-x-auto leading-normal">
{`rule_id: FIN-08
version: 2.4
title: "Deposit Insurance & Partner Bank Pass-Through"
jurisdiction: "US-FDIC-12CFR328"
severity: high

triggers:
  - patterns: ["FDIC insured", "insured deposits", "guaranteed balances"]
  - claim_type: "financial_protection"

requirements:
  evidence_anchor: "DOC-FDIC-EVOLVE-09"
  mandatory_qualifier: "held at [Named Member FDIC Partner Bank]"
  forbidden_superlatives: ["100% guaranteed", "proprietary insurance"]

evolution_log:
  - v2.3: "Permitted generic partner bank disclaimer."
  - v2.4: "Mandated exact legal institution name per FDIC 2025 bulletin."`}
              </pre>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-3">
              <h4 className="font-bold text-[#1F2D27] dark:text-[#ECF4EF] text-base">
                CI/CD Webhook & Pre-Publish Verification
              </h4>
              <p>
                Block unverified content before it hits production with the Markwise CLI or REST API:
              </p>
              <pre className="p-4 bg-[#07130E] text-[#ECF4EF] border border-[#1E382D] rounded-xl font-mono text-xs overflow-x-auto leading-normal">
{`# Pre-publish GitHub Action check
curl -X POST https://api.markwise.com/v1/verify \\
  -H "Authorization: Bearer $MARKWISE_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "content": "Our zero-fee card delivers guaranteed fraud protection...",
    "jurisdiction": "US",
    "channel": "landing_page",
    "enforce_level": "strict"
  }'

# Response: HTTP 422 Unprocessable Content (Violations Detected)`}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#CFE4D8] dark:border-[#1E382D] flex items-center justify-between shrink-0">
          <span className="text-xs text-[#52665D] dark:text-[#94ABA0]">
            Markwise SDK v3.8.2 · Enterprise OpenAPI Spec
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white dark:text-[#07130E] bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] rounded-lg transition-colors cursor-pointer"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
}
