'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch,
  Sparkles,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Layers,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';

export interface PromoteIssueContext {
  id: string;
  flaggedPhrase?: string;
  explanation: string;
  suggestedFix: string;
  severity: string;
  draftTitle?: string;
}

export interface PromotedRuleOutcome {
  issueId: string;
  upgraded: boolean;
  rule: {
    id: string;
    workspaceId: string;
    title: string;
    definition: string;
    severity: string;
    type: string;
    version: number;
    currentVersion: number;
    createdAt: string;
  };
  versionRecord: {
    id: string;
    version: number;
    title: string;
    definition: string;
    severity: string;
    createdAt: string;
    createdBy: string;
    changeReason: string | null;
  };
}

interface ExistingRuleOption {
  id: string;
  title: string;
  version: number;
  currentVersion: number;
  type: string;
  severity: string;
}

interface PromoteRuleModalProps {
  issue: PromoteIssueContext | null;
  onClose: () => void;
  onPromoted?: (outcome: PromotedRuleOutcome) => void;
}

export function PromoteRuleModal({
  issue,
  onClose,
  onPromoted,
}: PromoteRuleModalProps) {
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isCommitting, setIsCommitting] = useState(false);
  const [aiSynthesized, setAiSynthesized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [committedOutcome, setCommittedOutcome] = useState<PromotedRuleOutcome | null>(null);

  const [mode, setMode] = useState<'CREATE_NEW' | 'UPGRADE_EXISTING'>('CREATE_NEW');
  const [existingRules, setExistingRules] = useState<ExistingRuleOption[]>([]);
  const [targetRuleId, setTargetRuleId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [definition, setDefinition] = useState('');
  const [severity, setSeverity] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('MEDIUM');
  const [type, setType] = useState<'TERMINOLOGY' | 'LEGAL' | 'TONE' | 'STYLE'>('TERMINOLOGY');
  const [changeReason, setChangeReason] = useState('');

  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!issue) return;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setCommittedOutcome(null);
    setError(null);
    setIsSynthesizing(true);
    setAiSynthesized(false);

    (async () => {
      try {
        const res = await fetch('/api/rules/promote-correction', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          credentials: 'include',
          signal: controller.signal,
          body: JSON.stringify({
            issueId: issue.id,
            mode: 'synthesize',
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (controller.signal.aborted) return;

        if (!res.ok) {
          throw new Error(data.error || 'Could not synthesize a rule draft.');
        }

        const p = data.proposal || {};
        const rulesList: ExistingRuleOption[] = Array.isArray(data.existingRules)
          ? data.existingRules
          : [];

        setExistingRules(rulesList);
        setAiSynthesized(Boolean(data.aiSynthesized));
        setMode(p.action === 'UPGRADE_EXISTING' && p.targetRuleId ? 'UPGRADE_EXISTING' : 'CREATE_NEW');
        setTargetRuleId(p.targetRuleId || rulesList[0]?.id || '');
        setTitle(p.title || '');
        setDefinition(p.definition || '');
        setSeverity(p.severity === 'HIGH' || p.severity === 'LOW' ? p.severity : 'MEDIUM');
        setType(
          p.type === 'LEGAL' || p.type === 'TONE' || p.type === 'STYLE'
            ? p.type
            : 'TERMINOLOGY'
        );
        setChangeReason(p.changeReason || '');
      } catch (err: unknown) {
        if (
          (err instanceof DOMException && err.name === 'AbortError') ||
          controller.signal.aborted
        ) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to draft rule automatically.');
        setTitle(
          issue.flaggedPhrase
            ? `Avoid Unverified Claim: "${issue.flaggedPhrase.slice(0, 42)}"`
            : 'Codified Brand Policy Rule'
        );
        setDefinition(
          `Avoid using "${issue.flaggedPhrase || 'flagged phrasing'}". Prefer compliant wording such as "${issue.suggestedFix}".`
        );
        setSeverity(
          issue.severity === 'HIGH' || issue.severity === 'LOW' ? issue.severity : 'MEDIUM'
        );
        setChangeReason(`Learned from accepted correction: "${issue.suggestedFix}".`);
      } finally {
        if (controllerRef.current === controller) {
          setIsSynthesizing(false);
        }
      }
    })();

    return () => {
      controller.abort();
    };
  }, [issue]);

  if (!issue) return null;

  const selectedTargetRule = existingRules.find((r) => r.id === targetRuleId);

  const handleCommit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !definition.trim()) {
      setError('Rule title and enforcement definition are required.');
      return;
    }

    setError(null);
    setIsCommitting(true);

    try {
      const res = await fetch('/api/rules/promote-correction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          issueId: issue.id,
          mode: 'commit',
          customRule: {
            title: title.trim(),
            definition: definition.trim(),
            severity,
            type,
            changeReason: changeReason.trim(),
            targetRuleId: mode === 'UPGRADE_EXISTING' && targetRuleId ? targetRuleId : null,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to codify rule.');
      }

      const outcome: PromotedRuleOutcome = {
        issueId: issue.id,
        upgraded: Boolean(data.upgraded),
        rule: data.rule,
        versionRecord: data.versionRecord,
      };
      setCommittedOutcome(outcome);
      onPromoted?.(outcome);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save promoted rule.');
    } finally {
      setIsCommitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.16 }}
          className="w-full max-w-2xl rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-2xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[var(--border)] bg-[var(--background)]/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] flex items-center justify-center shrink-0">
                <GitBranch className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-[var(--text)]">
                    Promote Correction to Brand Rule
                  </h3>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                    Closed-Loop Learning
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Turn this accepted fix into a versioned rule enforced on all future scans.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                controllerRef.current?.abort();
                onClose();
              }}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--card)] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 max-h-[80vh] overflow-y-auto space-y-5">
            <div className="rounded-2xl p-4 bg-[var(--background)] border border-[var(--border)] space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Source Human-Accepted Correction
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {issue.flaggedPhrase && (
                  <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 line-through font-mono">
                    {issue.flaggedPhrase}
                  </span>
                )}
                {issue.flaggedPhrase && (
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                )}
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono font-semibold">
                  {issue.suggestedFix}
                </span>
              </div>
            </div>

            {committedOutcome ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[var(--text)]">
                    {committedOutcome.upgraded
                      ? `Rule Upgraded to v${committedOutcome.rule.version}.0!`
                      : 'New Brand Rule Codified (v1.0)!'}
                  </h4>
                  <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                    <strong className="text-[var(--text)]">{committedOutcome.rule.title}</strong> is
                    now live in your Brand Rules Engine and will automatically enforce this pattern on every future draft and webpage scan.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2.5 pt-1">
                  <Link
                    href="/dashboard/rules"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] text-xs font-semibold shadow-sm hover:bg-[#256B4C] dark:hover:bg-[#48B07E]"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Open Brand Rules Engine
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--background)] cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : isSynthesizing ? (
              <div className="p-10 text-center space-y-3 rounded-2xl bg-[var(--background)]/60 border border-[var(--border)]">
                <Loader2 className="w-7 h-7 animate-spin text-emerald-600 dark:text-emerald-400 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[var(--text)]">
                    Synthesizing Generalized Brand Rule...
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Checking your existing codex to decide whether to create v1.0 or upgrade an existing rule.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCommit} className="space-y-4">
                {aiSynthesized && (
                  <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      AI Policy Architect drafted this generalized rule from your accepted fix. Review or customize before codifying.
                    </span>
                  </div>
                )}

                {error && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {existingRules.length > 0 && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[var(--text)]">
                      Codification Strategy
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setMode('CREATE_NEW')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          mode === 'CREATE_NEW'
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-[var(--text)]'
                            : 'bg-[var(--background)] border-[var(--border)] text-[var(--text-muted)]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <PlusCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          Create New Rule (v1.0)
                        </div>
                        <p className="text-[11px] opacity-80 mt-0.5">
                          Add a standalone enforceable policy to your codex.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMode('UPGRADE_EXISTING');
                          if (!targetRuleId && existingRules[0]) {
                            setTargetRuleId(existingRules[0].id);
                          }
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          mode === 'UPGRADE_EXISTING'
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-[var(--text)]'
                            : 'bg-[var(--background)] border-[var(--border)] text-[var(--text-muted)]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <RefreshCw className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F]" />
                          Upgrade Existing Rule
                        </div>
                        <p className="text-[11px] opacity-80 mt-0.5">
                          Bump version (e.g. v1.0 &rarr; v2.0) and save history.
                        </p>
                      </button>
                    </div>

                    {mode === 'UPGRADE_EXISTING' && (
                      <div className="pt-1">
                        <select
                          value={targetRuleId}
                          onChange={(e) => setTargetRuleId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F]"
                        >
                          {existingRules.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.title} (currently v{r.currentVersion || r.version}.0 &rarr; v
                              {Math.max(r.version, r.currentVersion || 1) + 1}.0)
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1">
                    Rule Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Prohibit Unverified Performance Superlatives"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text)] mb-1">
                      Severity Tier
                    </label>
                    <select
                      value={severity}
                      onChange={(e) =>
                        setSeverity(e.target.value as 'HIGH' | 'MEDIUM' | 'LOW')
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)]"
                    >
                      <option value="HIGH">HIGH (Blocking)</option>
                      <option value="MEDIUM">MEDIUM (Warning)</option>
                      <option value="LOW">LOW (Stylistic)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text)] mb-1">
                      Category
                    </label>
                    <select
                      value={type}
                      onChange={(e) =>
                        setType(
                          e.target.value as 'TERMINOLOGY' | 'LEGAL' | 'TONE' | 'STYLE'
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)]"
                    >
                      <option value="TERMINOLOGY">Terminology</option>
                      <option value="LEGAL">Legal Compliance</option>
                      <option value="TONE">Brand Voice &amp; Tone</option>
                      <option value="STYLE">Editorial Style</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1">
                    Enforceable Policy Definition
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={definition}
                    onChange={(e) => setDefinition(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] resize-y"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1">
                    Audit Trail Change Reason
                  </label>
                  <input
                    type="text"
                    value={changeReason}
                    onChange={(e) => setChangeReason(e.target.value)}
                    placeholder="Why this rule was created or upgraded..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--card)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCommitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] hover:bg-[#256B4C] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-60"
                  >
                    {isCommitting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <GitBranch className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isCommitting
                        ? 'Codifying...'
                        : mode === 'UPGRADE_EXISTING' && selectedTargetRule
                        ? `Upgrade to v${Math.max(selectedTargetRule.version, selectedTargetRule.currentVersion || 1) + 1}.0`
                        : 'Codify Brand Rule (v1.0)'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
