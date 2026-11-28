'use client';

import React, { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Plus,
  AlertTriangle,
  Shield,
  Search,
  CheckCircle2,
  Trash2,
  Sparkles,
  Calendar,
  Loader2,
  GitBranch,
  History,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Brain,
  Check,
  Scale,
} from 'lucide-react';
import { createRule, deleteRule, type CreateRuleInput } from '@/app/actions/rules';
import {
  PromoteRuleModal,
  type PromoteIssueContext,
  type PromotedRuleOutcome,
} from '@/components/dashboard/PromoteRuleModal';
import { RulebookPacksPanel } from '@/components/dashboard/RulebookPacksPanel';
import { INDUSTRY_RULEBOOK_PACKS } from '@/lib/rulebook-packs';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';

export interface RuleVersionItem {
  id: string;
  version: number;
  title: string;
  definition: string;
  severity: string;
  createdAt: string;
  createdBy: string;
  changeReason: string | null;
}

export interface RuleItem {
  id: string;
  workspaceId: string;
  title: string;
  severity: string;
  type: string;
  definition: string;
  version: number;
  currentVersion?: number;
  createdAt: Date | string;
  versions?: RuleVersionItem[];
}

export interface CorrectionMemoryItem {
  id: string;
  contentId: string;
  draftTitle: string;
  flaggedPhrase?: string;
  explanation: string;
  suggestedFix: string;
  severity: string;
  status: string;
  linkedRuleId: string | null;
  linkedRuleTitle: string | null;
  linkedRuleVersion: number | null;
}

interface RuleListProps {
  initialRules: RuleItem[];
  initialCorrections?: CorrectionMemoryItem[];
}

export function RuleList({
  initialRules,
  initialCorrections = [],
}: RuleListProps) {
  const router = useRouter();
  const [rules, setRules] = useState<RuleItem[]>(initialRules);
  const [corrections, setCorrections] =
    useState<CorrectionMemoryItem[]>(initialCorrections);
  const [activeTab, setActiveTab] = useState<'RULES' | 'MEMORY' | 'PACKS'>('RULES');
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [memoryFilter, setMemoryFilter] = useState<'ALL' | 'UNPROMOTED' | 'CODIFIED'>('ALL');
  const [expandedRuleIds, setExpandedRuleIds] = useState<Record<string, boolean>>({});
  const [promotingIssue, setPromotingIssue] = useState<PromoteIssueContext | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Form State
  const [title, setTitle] = useState('');
  const [definition, setDefinition] = useState('');
  const [severity, setSeverity] = useState('MEDIUM');
  const [type, setType] = useState('TERMINOLOGY');
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const unpromotedCount = useMemo(
    () => corrections.filter((c) => c.status !== 'RULE_CREATED').length,
    [corrections]
  );

  const codifiedCount = useMemo(
    () => corrections.filter((c) => c.status === 'RULE_CREATED').length,
    [corrections]
  );

  const toggleRuleHistory = (ruleId: string) => {
    setExpandedRuleIds((prev) => ({ ...prev, [ruleId]: !prev[ruleId] }));
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Please enter a descriptive rule title.');
      return;
    }
    if (!definition.trim()) {
      setFormError('Please enter the rule enforcement definition.');
      return;
    }

    startTransition(async () => {
      try {
        const input: CreateRuleInput = {
          title: title.trim(),
          definition: definition.trim(),
          severity,
          type,
        };
        const created = await createRule(input);
        const nowIso = new Date().toISOString();

        const nextRule: RuleItem = {
          id: created.id,
          workspaceId: created.workspaceId,
          title: created.title,
          severity: created.severity,
          type: created.type,
          definition: created.definition,
          version: created.version,
          currentVersion: created.currentVersion,
          createdAt: created.createdAt ? new Date(created.createdAt).toISOString() : nowIso,
          versions:
            created.versions && created.versions.length > 0
              ? created.versions.map((v) => ({
                  id: v.id,
                  version: v.version,
                  title: v.title,
                  definition: v.definition,
                  severity: v.severity,
                  createdAt: v.createdAt ? new Date(v.createdAt).toISOString() : nowIso,
                  createdBy: v.createdBy,
                  changeReason: v.changeReason,
                }))
              : [
                  {
                    id: `v1-${created.id}`,
                    version: 1,
                    title: created.title,
                    definition: created.definition,
                    severity: created.severity,
                    createdAt: nowIso,
                    createdBy: 'Workspace Admin',
                    changeReason: 'Initial manual brand rule creation',
                  },
                ],
        };

        setRules((prev) => [nextRule, ...prev]);

        setTitle('');
        setDefinition('');
        setSeverity('MEDIUM');
        setType('TERMINOLOGY');
        setIsDialogOpen(false);
        setActiveTab('RULES');

        router.refresh();
      } catch (err: unknown) {
        setFormError(err instanceof Error ? err.message : 'Failed to create rule.');
      }
    });
  };

  const handleDeleteRule = async (id: string) => {
    setActionError(null);
    startTransition(async () => {
      try {
        await deleteRule(id);
        setRules((prev) => prev.filter((r) => r.id !== id));
        setConfirmDeleteId(null);
        router.refresh();
      } catch (err: unknown) {
        setActionError(err instanceof Error ? err.message : 'Failed to delete rule.');
      }
    });
  };

  const handleRulePromoted = (outcome: PromotedRuleOutcome) => {
    const newVersionRecord: RuleVersionItem = {
      id: outcome.versionRecord.id,
      version: outcome.versionRecord.version,
      title: outcome.versionRecord.title,
      definition: outcome.versionRecord.definition,
      severity: outcome.versionRecord.severity,
      createdAt:
        typeof outcome.versionRecord.createdAt === 'string'
          ? outcome.versionRecord.createdAt
          : new Date().toISOString(),
      createdBy: outcome.versionRecord.createdBy,
      changeReason: outcome.versionRecord.changeReason,
    };

    setRules((prev) => {
      const exists = prev.some((r) => r.id === outcome.rule.id);
      if (exists) {
        return prev.map((r) =>
          r.id === outcome.rule.id
            ? {
                ...r,
                title: outcome.rule.title,
                definition: outcome.rule.definition,
                severity: outcome.rule.severity,
                type: outcome.rule.type,
                version: outcome.rule.version,
                currentVersion: outcome.rule.currentVersion,
                versions: [newVersionRecord, ...(r.versions || [])],
              }
            : r
        );
      }

      const createdItem: RuleItem = {
        id: outcome.rule.id,
        workspaceId: outcome.rule.workspaceId,
        title: outcome.rule.title,
        definition: outcome.rule.definition,
        severity: outcome.rule.severity,
        type: outcome.rule.type,
        version: outcome.rule.version,
        currentVersion: outcome.rule.currentVersion,
        createdAt: outcome.rule.createdAt || new Date().toISOString(),
        versions: [newVersionRecord],
      };
      return [createdItem, ...prev];
    });

    setCorrections((prev) =>
      prev.map((c) =>
        c.id === outcome.issueId
          ? {
              ...c,
              status: 'RULE_CREATED',
              linkedRuleId: outcome.rule.id,
              linkedRuleTitle: outcome.rule.title,
              linkedRuleVersion: outcome.rule.version,
            }
          : c
      )
    );

    setExpandedRuleIds((prev) => ({ ...prev, [outcome.rule.id]: true }));
    setBannerMessage(
      outcome.upgraded
        ? `Upgraded "${outcome.rule.title}" to v${outcome.rule.version}.0 from accepted correction.`
        : `Codified new Brand Rule "${outcome.rule.title}" (v1.0) from accepted correction.`
    );
    router.refresh();
  };

  const handlePackInstalled = (
    installedRules: RuleItem[],
    packName: string,
    skippedCount: number
  ) => {
    if (installedRules.length > 0) {
      setRules((prev) => {
        const existingIds = new Set(prev.map((r) => r.id));
        const deduped = installedRules.filter((r) => !existingIds.has(r.id));
        return [...deduped, ...prev];
      });
    }
    if (installedRules.length > 0) {
      setBannerMessage(
        `Installed ${installedRules.length} versioned rule${
          installedRules.length === 1 ? '' : 's'
        } from "${packName}"${
          skippedCount > 0 ? ` (${skippedCount} already active)` : ''
        }.`
      );
    } else {
      setBannerMessage(`All rules from "${packName}" are already active in your workspace.`);
    }
    router.refresh();
  };

  const filteredRules = rules.filter((rule) => {
    const q = search.toLowerCase();
    const matchesSearch =
      rule.title.toLowerCase().includes(q) ||
      rule.definition.toLowerCase().includes(q) ||
      rule.type.toLowerCase().includes(q);
    const matchesSeverity =
      severityFilter === 'ALL' || rule.severity.toUpperCase() === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  const filteredCorrections = corrections.filter((item) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      item.draftTitle.toLowerCase().includes(q) ||
      (item.flaggedPhrase || '').toLowerCase().includes(q) ||
      item.suggestedFix.toLowerCase().includes(q) ||
      item.explanation.toLowerCase().includes(q) ||
      (item.linkedRuleTitle || '').toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (memoryFilter === 'UNPROMOTED') return item.status !== 'RULE_CREATED';
    if (memoryFilter === 'CODIFIED') return item.status === 'RULE_CREATED';
    return true;
  });

  const getSeverityBadge = (sev: string) => {
    switch (sev.toUpperCase()) {
      case 'HIGH':
        return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20';
      case 'MEDIUM':
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
      case 'LOW':
      default:
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium mb-2">
            <Shield className="w-3.5 h-3.5" />
            <span>Deterministic Policy Codex &amp; Correction Memory</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] font-serif">
            Brand Rules Engine
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)]">
            Codify enforceable brand policies, inspect rule version history, and promote accepted fixes into permanent versioned rules.
          </p>
        </div>

        {/* Create Rule Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <button
              type="button"
              className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] hover:bg-[#256B4C] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Create Rule</span>
            </button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Brand Governance Rule</DialogTitle>
              <DialogDescription>
                Codify a new policy constraint to be automatically checked across all drafts.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateRule} className="space-y-4 pt-2">
              {formError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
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
                  placeholder="e.g. Prohibited Absolute Security Claims"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1">
                    Severity Tier
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] cursor-pointer"
                  >
                    <option value="HIGH">HIGH (Blocking)</option>
                    <option value="MEDIUM">MEDIUM (Warning)</option>
                    <option value="LOW">LOW (Stylistic)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1">
                    Rule Category
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] cursor-pointer"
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
                  Enforcement Constraint &amp; Explanation
                </label>
                <textarea
                  rows={3}
                  required
                  value={definition}
                  onChange={(e) => setDefinition(e.target.value)}
                  placeholder="Explain exactly what is prohibited, why it matters, and how to fix it..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] transition-colors resize-none"
                />
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <button
                    type="button"
                    className="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--card)] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </DialogClose>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] hover:bg-[#256B4C] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isPending ? 'Saving...' : 'Save Rule'}</span>
                </button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Mode Tabs: Active Brand Rules vs Correction Memory */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('RULES')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'RULES'
                ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Active Brand Rules ({rules.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('MEMORY')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'MEMORY'
                ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Correction Memory ({corrections.length})</span>
            {unpromotedCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === 'MEMORY'
                    ? 'bg-white/20 text-white dark:bg-[#07130E]/20 dark:text-[#07130E]'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {unpromotedCount} Ready
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PACKS')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'PACKS'
                ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Industry Rulebooks ({INDUSTRY_RULEBOOK_PACKS.length} Packs)</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong className="text-[var(--text)]">{codifiedCount}</strong> learned rule
              {codifiedCount === 1 ? '' : 's'} codified from human reviews
            </span>
          </span>
        </div>
      </div>

      {bannerMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-medium">{bannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-[11px] font-semibold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {actionError && (
        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-[11px] font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Filters & Search Bar (for Rules and Correction Memory tabs) */}
      {activeTab !== 'PACKS' && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'RULES'
                  ? 'Search rules by keyword, category, or definition...'
                  : 'Search accepted fixes, phrases, or drafts...'
              }
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] transition-all shadow-2xs"
            />
          </div>

          {activeTab === 'RULES' ? (
            <div className="flex items-center gap-1.5 p-1 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xs">
              {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSeverityFilter(tier)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    severityFilter === tier
                      ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 p-1 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xs">
              {(
                [
                  { id: 'ALL', label: `All (${corrections.length})` },
                  { id: 'UNPROMOTED', label: `Ready to Promote (${unpromotedCount})` },
                  { id: 'CODIFIED', label: `Codified (${codifiedCount})` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMemoryFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    memoryFilter === opt.id
                      ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3A. Active Brand Rules View */}
      {activeTab === 'RULES' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            <AnimatePresence mode="popLayout">
              {filteredRules.map((rule) => {
                const versionNumber = rule.currentVersion || rule.version || 1;
                const versionList = rule.versions || [];
                const isHistoryOpen = !!expandedRuleIds[rule.id];
                const hasLearnedHistory =
                  versionNumber > 1 ||
                  versionList.some((v) =>
                    (v.changeReason || '').toLowerCase().includes('correction') ||
                    (v.changeReason || '').toLowerCase().includes('learned') ||
                    (v.changeReason || '').toLowerCase().includes('accepted')
                  );

                return (
                  <motion.div
                    key={rule.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.18 } }}
                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                    className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-3.5">
                      {/* Card Header: Badges & Clickable Version Audit Pill */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getSeverityBadge(
                              rule.severity
                            )}`}
                          >
                            {rule.severity}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--background)] border border-[var(--border)] text-[var(--text-muted)]">
                            {rule.type}
                          </span>
                          {hasLearnedHistory && (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                              title="Evolved via Closed-Loop Correction Memory"
                            >
                              <Sparkles className="w-2.5 h-2.5" />
                              Learned
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleRuleHistory(rule.id)}
                          className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md border transition-colors cursor-pointer shrink-0 ${
                            isHistoryOpen
                              ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] border-transparent'
                              : 'bg-[var(--background)] text-[var(--text-muted)] hover:text-[var(--text)] border-[var(--border)]'
                          }`}
                          title="Inspect version history audit trail"
                        >
                          <GitBranch className="w-2.5 h-2.5" />
                          <span>v{versionNumber}.0</span>
                          {isHistoryOpen ? (
                            <ChevronUp className="w-2.5 h-2.5" />
                          ) : (
                            <ChevronDown className="w-2.5 h-2.5" />
                          )}
                        </button>
                      </div>

                      {/* Title */}
                      <h3 className="text-base font-bold text-[var(--text)] font-serif group-hover:text-[#2E7D5B] dark:group-hover:text-[#58C48F] transition-colors">
                        {rule.title}
                      </h3>

                      {/* Definition */}
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        {rule.definition}
                      </p>

                      {/* Expandable Version Audit Trail */}
                      <AnimatePresence initial={false}>
                        {isHistoryOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18 }}
                            className="overflow-hidden"
                          >
                            <div className="pt-3 mt-2 border-t border-[var(--border)] space-y-2.5">
                              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                <span className="inline-flex items-center gap-1">
                                  <History className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  Version Audit Trail
                                </span>
                                <span>
                                  {versionList.length || 1} revision
                                  {(versionList.length || 1) === 1 ? '' : 's'}
                                </span>
                              </div>

                              {versionList.length > 0 ? (
                                <div className="space-y-2">
                                  {versionList.map((ver, idx) => (
                                    <div
                                      key={ver.id}
                                      className={`p-2.5 rounded-xl border text-[11px] space-y-1 ${
                                        idx === 0
                                          ? 'bg-emerald-500/5 border-emerald-500/20'
                                          : 'bg-[var(--background)]/70 border-[var(--border)]'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono font-bold text-[var(--text)]">
                                          v{ver.version}.0{idx === 0 ? ' (Current)' : ''}
                                        </span>
                                        <span className="text-[10px] text-[var(--text-muted)]">
                                          {new Date(ver.createdAt).toLocaleDateString(undefined, {
                                            month: 'short',
                                            day: 'numeric',
                                          })}
                                        </span>
                                      </div>
                                      {ver.changeReason && (
                                        <p className="text-[var(--text)] leading-snug">
                                          {ver.changeReason}
                                        </p>
                                      )}
                                      <p className="text-[10px] text-[var(--text-muted)] truncate">
                                        By {ver.createdBy}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 text-[11px] text-[var(--text-muted)]">
                                  Baseline v{versionNumber}.0 rule active since{' '}
                                  {new Date(rule.createdAt).toLocaleDateString()}.
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Card Footer: Metadata & Delete */}
                    <div className="mt-5 pt-4 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            {new Date(rule.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRuleHistory(rule.id)}
                          className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          {isHistoryOpen ? 'Hide History' : 'History'}
                        </button>
                      </div>

                      {confirmDeleteId === rule.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteRule(rule.id)}
                            disabled={isPending}
                            className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[10px] font-semibold cursor-pointer disabled:opacity-50"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] text-[10px] font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rule.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-500/10 transition-all cursor-pointer"
                          title="Delete Rule"
                          aria-label="Delete Rule"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {filteredRules.length === 0 && (
            <div className="p-12 text-center rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--background)] border border-[var(--border)] text-[var(--text-muted)] flex items-center justify-center mx-auto">
                <BookOpen className="w-6 h-6 stroke-[1.8]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text)] font-serif">
                  No brand rules found
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-1 max-w-md mx-auto">
                  {search
                    ? `No rules matched your search query "${search}".`
                    : 'Create your first custom rule manually, promote an accepted fix, or install a curated Industry Compliance Rulebook Pack in 1 click.'}
                </p>
              </div>
              {!search && (
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('PACKS')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] hover:bg-[#256B4C] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-bold shadow-sm transition-all cursor-pointer"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>Browse Industry Rulebooks (4 Packs)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDialogOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--card)] text-xs font-semibold text-[var(--text)] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Custom Rule</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* 3B. Correction Memory View (Closed-Loop Learning) */}
      {activeTab === 'MEMORY' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] flex items-center justify-center shrink-0">
                <Brain className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[var(--text)]">
                  Closed-Loop Correction Memory (Learn &rarr; Improve)
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Every fix accepted during Content Review is logged here. Click{' '}
                  <strong className="text-[var(--text)]">Promote to Brand Rule</strong> to have AI generalize the correction into a versioned rule (v1.0 or vN &rarr; vN+1).
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/review"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-xs font-semibold text-[var(--text)] shrink-0"
            >
              <span>Open Content Review</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          {filteredCorrections.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-[var(--card)] border border-[var(--border)] space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--background)] border border-[var(--border)] text-[var(--text-muted)] flex items-center justify-center mx-auto">
                <Brain className="w-6 h-6 stroke-[1.8]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text)] font-serif">
                  No Accepted Corrections Yet
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-1 max-w-md mx-auto">
                  Run a compliance review on a draft or live webpage and click{' '}
                  <strong>Apply Fix</strong> on any flagged issue. It will appear here ready for 1-click promotion into a versioned Brand Rule.
                </p>
              </div>
              <div>
                <Link
                  href="/dashboard/review"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] text-xs font-semibold shadow-sm hover:bg-[#256B4C] dark:hover:bg-[#48B07E]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Go to Content Review
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredCorrections.map((item) => {
                const isCodified = item.status === 'RULE_CREATED';

                return (
                  <div
                    key={item.id}
                    className={`p-5 rounded-3xl border shadow-xs flex flex-col justify-between gap-4 transition-all ${
                      isCodified
                        ? 'bg-emerald-500/5 border-emerald-500/25'
                        : 'bg-[var(--card)] border-[var(--border)] hover:shadow-md'
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Header Row */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getSeverityBadge(
                              item.severity
                            )}`}
                          >
                            {item.severity}
                          </span>
                          <Link
                            href={`/dashboard/review?contentId=${encodeURIComponent(item.contentId)}`}
                            className="text-xs font-semibold text-[var(--text)] hover:underline inline-flex items-center gap-1 truncate max-w-[220px]"
                          >
                            <span className="truncate">{item.draftTitle}</span>
                            <ExternalLink className="w-3 h-3 shrink-0 text-[var(--text-muted)]" />
                          </Link>
                        </div>

                        {isCodified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                            <Check className="w-3 h-3" />
                            Codified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                            Ready to Promote
                          </span>
                        )}
                      </div>

                      {/* Before -> After Diff Box */}
                      <div className="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--border)] space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {item.flaggedPhrase && (
                            <>
                              <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 line-through font-mono">
                                {item.flaggedPhrase}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                            </>
                          )}
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono font-semibold">
                            {item.suggestedFix}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                          {item.explanation}
                        </p>
                      </div>
                    </div>

                    {/* Footer Action */}
                    <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                      {item.linkedRuleTitle ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('RULES');
                            if (item.linkedRuleId) {
                              setExpandedRuleIds((prev) => ({
                                ...prev,
                                [item.linkedRuleId!]: true,
                              }));
                            }
                          }}
                          className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <GitBranch className="w-3.5 h-3.5" />
                          <span>
                            {item.linkedRuleTitle}
                            {item.linkedRuleVersion ? ` (v${item.linkedRuleVersion}.0)` : ''}
                          </span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          No codified rule linked yet
                        </span>
                      )}

                      {!isCodified && (
                        <button
                          type="button"
                          onClick={() =>
                            setPromotingIssue({
                              id: item.id,
                              flaggedPhrase: item.flaggedPhrase,
                              explanation: item.explanation,
                              suggestedFix: item.suggestedFix,
                              severity: item.severity,
                              draftTitle: item.draftTitle,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] hover:bg-[#256B4C] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
                        >
                          <GitBranch className="w-3.5 h-3.5" />
                          <span>Promote to Brand Rule</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3C. Opt-In Industry Compliance Rulebook Packs View */}
      {activeTab === 'PACKS' && (
        <RulebookPacksPanel
          existingRules={rules}
          onPackInstalled={handlePackInstalled}
        />
      )}

      {/* Closed-Loop Promotion Modal */}
      <PromoteRuleModal
        issue={promotingIssue}
        onClose={() => setPromotingIssue(null)}
        onPromoted={handleRulePromoted}
      />
    </div>
  );
}

export default RuleList;
