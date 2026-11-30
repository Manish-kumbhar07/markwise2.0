'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import posthog from 'posthog-js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Loader2,
  Check,
  BookOpen,
  FilePlus2,
  Upload,
  Globe,
  AlertTriangle,
  GitBranch,
  Wand2,
  Send,
  Award,
} from 'lucide-react';
import {
  createDraft,
  runAIReview,
  acceptIssue,
  type ReviewContentResult,
  type ReviewIssueResult,
} from '@/app/actions/review';
import { submitForReview, approveContent } from '@/app/actions/workflow';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import {
  PromoteRuleModal,
  type PromoteIssueContext,
  type PromotedRuleOutcome,
} from '@/components/dashboard/PromoteRuleModal';

export interface DraftSummary {
  id: string;
  title: string;
  status: string;
}

interface ReviewViewProps {
  initialContent: ReviewContentResult;
  initialDrafts?: DraftSummary[];
  workspaceName: string;
  websiteUrl?: string;
  isCreator?: boolean;
  canApprove?: boolean;
  approvedBy?: string | null;
  approvedAt?: string | null;
}

const WIZARD_STEPS = [
  { id: 1, label: 'Add Content' },
  { id: 2, label: 'Select Scope' },
  { id: 3, label: 'Run Review' },
  { id: 4, label: 'Resolve Issues' },
  { id: 5, label: 'Submit' },
] as const;

const EXAMPLE_DRAFT =
  'Our next-generation platform guarantees the fastest enterprise deployment times in the industry with zero risk and 100% unbreakable security.';

function buildInitialAppliedMap(issues: ReviewIssueResult[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const iss of issues) {
    if (iss.status === 'ACCEPTED' || iss.status === 'RULE_CREATED') {
      map[iss.id] = true;
    }
  }
  return map;
}

function extractPhraseForIssue(issue: ReviewIssueResult, bodyText: string): string | null {
  if (
    issue.flaggedPhrase &&
    issue.flaggedPhrase.length >= 3 &&
    bodyText.toLowerCase().includes(issue.flaggedPhrase.toLowerCase())
  ) {
    return issue.flaggedPhrase;
  }

  const quotedMatches = Array.from(issue.why.matchAll(/"([^"]{3,140})"/g)).map((m) => m[1]);
  const match = quotedMatches.find((phrase) =>
    bodyText.toLowerCase().includes(phrase.toLowerCase())
  );
  return match || null;
}

function applyReplacement(bodyText: string, issue: ReviewIssueResult): string {
  if (!issue.suggestedFix) return bodyText;
  const matchingPhrase = extractPhraseForIssue(issue, bodyText);
  if (matchingPhrase) {
    const escaped = matchingPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return bodyText.replace(new RegExp(escaped, 'i'), issue.suggestedFix);
  }
  return `${bodyText.trim()}\n\n${issue.suggestedFix}`;
}

export function ReviewView({
  initialContent,
  initialDrafts = [],
  workspaceName,
  websiteUrl,
  isCreator = true,
  canApprove = false,
  approvedBy = null,
  approvedAt = null,
}: ReviewViewProps) {
  const [step, setStep] = useState<number>(1);
  const [drafts, setDrafts] = useState<DraftSummary[]>(initialDrafts);
  const [contentId, setContentId] = useState(initialContent.id);
  const [title, setTitle] = useState(initialContent.title || '');
  const [bodyText, setBodyText] = useState(initialContent.bodyText || '');
  const [issues, setIssues] = useState<ReviewIssueResult[]>(initialContent.issues || []);
  const [appliedFixes, setAppliedFixes] = useState<Record<string, boolean>>(() =>
    buildInitialAppliedMap(initialContent.issues || [])
  );

  // Step 2: Scope checkboxes
  const [useBrandRules, setUseBrandRules] = useState(true);
  const [checkFactVault, setCheckFactVault] = useState(true);

  // Loading & submission states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isApplyingSafeFixes, setIsApplyingSafeFixes] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contentStatus, setContentStatus] = useState<string>(
    initialContent.status || 'DRAFT'
  );
  const [submittedApproved, setSubmittedApproved] = useState(
    initialContent.status === 'APPROVED' || initialContent.status === 'SUBMITTED_FOR_REVIEW'
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isScanningUrl, setIsScanningUrl] = useState(false);
  const [isExtractingDoc, setIsExtractingDoc] = useState(false);
  const [scanUrlInput, setScanUrlInput] = useState(websiteUrl || '');
  const [showImportTools, setShowImportTools] = useState(false);
  const [promotingIssue, setPromotingIssue] = useState<PromoteIssueContext | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Group issues by severity
  const blockingIssues = useMemo(
    () => issues.filter((i) => i.severity.toUpperCase() === 'HIGH'),
    [issues]
  );
  const needsReviewIssues = useMemo(
    () => issues.filter((i) => i.severity.toUpperCase() === 'MEDIUM'),
    [issues]
  );
  const suggestionIssues = useMemo(
    () => issues.filter((i) => i.severity.toUpperCase() === 'LOW'),
    [issues]
  );

  const openBlockingCount = useMemo(
    () => blockingIssues.filter((i) => !appliedFixes[i.id]).length,
    [blockingIssues, appliedFixes]
  );

  const openSuggestions = useMemo(
    () => suggestionIssues.filter((i) => !appliedFixes[i.id]),
    [suggestionIssues, appliedFixes]
  );

  const handleNewDraft = () => {
    setContentId('');
    setTitle('');
    setBodyText('');
    setIssues([]);
    setAppliedFixes({});
    setSubmittedApproved(false);
    setErrorMessage(null);
    setStep(1);
  };

  const handleSelectDraft = async (selectedId: string) => {
    if (!selectedId) {
      handleNewDraft();
      return;
    }
    setErrorMessage(null);
    try {
      const res = await fetch(
        `/api/review/draft?contentId=${encodeURIComponent(selectedId)}`,
        { method: 'GET', credentials: 'include' }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load draft.');

      setContentId(data.id);
      setTitle(data.title || '');
      setBodyText(data.bodyText || '');
      const loadedIssues: ReviewIssueResult[] = Array.isArray(data.issues) ? data.issues : [];
      setIssues(loadedIssues);
      setAppliedFixes(buildInitialAppliedMap(loadedIssues));
      setSubmittedApproved(data.status === 'APPROVED');
      setStep(1);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load draft.');
    }
  };

  const handleScanUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanUrlInput.trim()) return;
    setIsScanningUrl(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/review/scan-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({ url: scanUrlInput.trim() }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Could not extract content from URL.');
      setTitle(`Web Scan: ${payload.title || payload.hostname}`);
      setBodyText(payload.extractedText || '');
      setContentId('');
      setIssues([]);
      setAppliedFixes({});
      setShowImportTools(false);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to scan URL.');
    } finally {
      setIsScanningUrl(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsExtractingDoc(true);
    setErrorMessage(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/review/extract-document', {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include',
        body: formData,
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Failed to extract document.');
      setTitle(`Doc: ${payload.filename || file.name}`);
      setBodyText(payload.extractedText || '');
      setContentId('');
      setIssues([]);
      setAppliedFixes({});
      setShowImportTools(false);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to extract document.');
    } finally {
      setIsExtractingDoc(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRunAIReview = async () => {
    if (!bodyText.trim()) {
      setErrorMessage('Please add content in Step 1 before running an AI review.');
      setStep(1);
      return;
    }

    setErrorMessage(null);
    setIsAnalyzing(true);
    setSubmittedApproved(false);

    try {
      let activeId = contentId;
      const cleanTitle = title.trim() || 'Untitled Review Draft';

      if (!activeId) {
        const created = await createDraft({
          title: cleanTitle,
          bodyText,
        });
        activeId = created.id;
        setContentId(activeId);
        setTitle(created.title);
        setDrafts((prev) => [
          { id: activeId, title: created.title, status: 'DRAFT' },
          ...prev.filter((d) => d.id !== activeId),
        ]);
      }

      const detected = await runAIReview(activeId, bodyText, cleanTitle);
      setIssues(detected);
      setAppliedFixes({});
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === activeId ? { ...d, title: cleanTitle, status: 'IN_REVIEW' } : d
        )
      );
      setStep(4);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to run AI review.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyFix = async (issue: ReviewIssueResult) => {
    const updatedText = applyReplacement(bodyText, issue);
    setBodyText(updatedText);
    setAppliedFixes((prev) => ({ ...prev, [issue.id]: true }));
    setIssues((prev) =>
      prev.map((item) => (item.id === issue.id ? { ...item, status: 'ACCEPTED' } : item))
    );

    try {
      await acceptIssue(issue.id, updatedText);
    } catch (err) {
      console.error('Failed to persist applied fix:', err);
    }
  };

  const handleApplyAllSafeFixes = async () => {
    if (openSuggestions.length === 0) return;
    setIsApplyingSafeFixes(true);
    let updatedText = bodyText;
    const appliedIds: Record<string, boolean> = {};

    for (const issue of openSuggestions) {
      updatedText = applyReplacement(updatedText, issue);
      appliedIds[issue.id] = true;
    }

    setBodyText(updatedText);
    setAppliedFixes((prev) => ({ ...prev, ...appliedIds }));
    setIssues((prev) =>
      prev.map((item) =>
        appliedIds[item.id] ? { ...item, status: 'ACCEPTED' } : item
      )
    );

    try {
      for (const issue of openSuggestions) {
        await acceptIssue(issue.id, updatedText);
      }
    } catch (err) {
      console.error('Failed to apply all safe fixes:', err);
    } finally {
      setIsApplyingSafeFixes(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!contentId || openBlockingCount > 0) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await submitForReview(contentId);
      posthog.capture('review_completed', {
        issues_resolved: Object.keys(appliedFixes).length,
      });
      setContentStatus('SUBMITTED_FOR_REVIEW');
      setSubmittedApproved(true);
      setToastMessage('Submitted for review.');
      setTimeout(() => {
        setToastMessage((curr) => (curr === 'Submitted for review.' ? null : curr));
      }, 4500);
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === contentId ? { ...d, status: 'SUBMITTED_FOR_REVIEW' } : d
        )
      );
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to submit content.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewerDecision = async (decision: 'APPROVED' | 'REJECTED') => {
    if (!contentId || isCreator || !canApprove) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await approveContent(contentId, decision);
      setContentStatus(res.status);
      setSubmittedApproved(true);
      const msg =
        res.status === 'APPROVED'
          ? 'Content approved.'
          : 'Changes requested.';
      setToastMessage(msg);
      setTimeout(() => {
        setToastMessage((curr) => (curr === msg ? null : curr));
      }, 4500);
      setDrafts((prev) =>
        prev.map((d) => (d.id === contentId ? { ...d, status: res.status } : d))
      );
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to record decision.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRulePromoted = (outcome: PromotedRuleOutcome) => {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === outcome.issueId
          ? {
              ...item,
              status: 'RULE_CREATED',
              ruleTitle: `${outcome.rule.title} (v${outcome.rule.version}.0)`,
            }
          : item
      )
    );
  };

  const renderIssueGroup = (
    groupTitle: string,
    dotColor: string,
    badgeVariant: BadgeVariant,
    groupIssues: ReviewIssueResult[]
  ) => {
    if (groupIssues.length === 0) return null;

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
          <h3 className="text-base font-bold text-[var(--text)] flex items-center gap-2">
            <span aria-hidden="true">{dotColor}</span>
            <span>{groupTitle}</span>
          </h3>
          <span className="text-xs font-mono font-semibold text-[var(--text-muted)]">
            {groupIssues.filter((i) => !appliedFixes[i.id]).length} open / {groupIssues.length} total
          </span>
        </div>

        <div className="space-y-3">
          {groupIssues.map((issue) => {
            const isApplied = Boolean(appliedFixes[issue.id]);
            return (
              <div
                key={issue.id}
                className={`rounded-lg border p-5 transition-all ${
                  isApplied
                    ? 'bg-emerald-500/5 border-emerald-500/30 opacity-80'
                    : 'bg-[var(--card)] border-[var(--border)] shadow-sm'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={badgeVariant}>{issue.severity}</Badge>
                      <span className="text-sm font-bold text-[var(--text)]">
                        {issue.ruleTitle || 'Compliance Check'}
                      </span>
                      {isApplied && (
                        <Badge variant="success">Resolved</Badge>
                      )}
                    </div>

                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                      {issue.why}
                    </p>
                  </div>
                </div>

                {issue.suggestedFix && (
                  <div className="mt-4 pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm space-y-0.5 flex-1">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 block">
                        Suggested fix
                      </span>
                      <p className="text-sm font-medium text-[var(--text)]">
                        {issue.suggestedFix}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setPromotingIssue({
                            id: issue.id,
                            flaggedPhrase: issue.flaggedPhrase,
                            explanation: issue.why,
                            suggestedFix: issue.suggestedFix,
                            severity: issue.severity,
                            draftTitle: title || issue.ruleTitle,
                          })
                        }
                        className="px-3 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <GitBranch className="w-3.5 h-3.5" />
                        <span>Codify Rule</span>
                      </button>

                      {!isApplied && (
                        <button
                          type="button"
                          onClick={() => void handleApplyFix(issue)}
                          className="px-4 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#48B07E] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Apply Fix</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Full-Screen Loading Overlay for Run AI Review */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#07130E]/85 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0E1F18] border border-[#1E382D] rounded-3xl p-10 max-w-md w-full text-center space-y-5 shadow-2xl"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#58C48F]/15 border border-[#58C48F]/30 flex items-center justify-center mx-auto">
                <Loader2 className="w-8 h-8 text-[#58C48F] animate-spin" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#ECF4EF] font-serif">
                  Scanning against 140+ active brand rules...
                </h2>
                <p className="text-sm text-[#94ABA0]">
                  Evaluating claims, citations, and Fact Vault evidence for {workspaceName}.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header + Draft Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] font-serif">
            Guided Content Review
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Follow the 5-step workflow to check claims, resolve blockers, and approve copy.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {drafts.length > 0 && (
            <select
              value={contentId}
              onChange={(e) => void handleSelectDraft(e.target.value)}
              aria-label="Select existing draft"
              className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs font-medium text-[var(--text)] max-w-[200px]"
            >
              <option value="">New Draft...</option>
              {drafts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={handleNewDraft}
            className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-xs font-semibold text-[var(--text)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>New Draft</span>
          </button>
        </div>
      </div>

      {/* 5-Step Progress Indicator */}
      <nav aria-label="Review Steps" className="grid grid-cols-5 gap-2 sm:gap-3">
        {WIZARD_STEPS.map((s) => {
          const isCurrent = step === s.id;
          const isCompleted = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] border-[#2E7D5B] dark:border-[#58C48F] shadow-xs'
                  : isCompleted
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-[var(--text)]'
                  : 'bg-[var(--card)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-80">
                Step {s.id}
              </div>
              <div className="text-xs sm:text-sm font-semibold truncate mt-0.5">
                {s.label}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Error Banner */}
      {errorMessage && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Wizard Step Content */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-6 sm:p-8 space-y-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[var(--text)] font-serif">
                  1. Add Content
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                  Paste your marketing copy, landing page draft, or email below.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!title) setTitle('Q4 Enterprise Launch Copy');
                    setBodyText(EXAMPLE_DRAFT);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  Load Example Draft
                </button>
                <button
                  type="button"
                  onClick={() => setShowImportTools((prev) => !prev)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import URL / File</span>
                </button>
              </div>
            </div>

            {showImportTools && (
              <div className="p-4 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-3">
                <form onSubmit={handleScanUrl} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Globe className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={scanUrlInput}
                      onChange={(e) => setScanUrlInput(e.target.value)}
                      placeholder="https://example.com/pricing"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--text)]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isScanningUrl}
                    className="px-4 py-2 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {isScanningUrl ? 'Scanning...' : 'Fetch URL'}
                  </button>
                </form>
                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt,.md"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleFileUpload(f);
                    }}
                    className="text-xs text-[var(--text-muted)]"
                  />
                  {isExtractingDoc && (
                    <span className="text-xs text-[var(--text-muted)]">Extracting...</span>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Draft title (e.g., Q4 Product Launch Hero)"
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/40 dark:focus:ring-[#58C48F]/40"
              />
              <textarea
                rows={8}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder={`Example draft:\n"${EXAMPLE_DRAFT}"`}
                className="w-full p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm sm:text-base text-[var(--text)] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/40 dark:focus:ring-[#58C48F]/40 resize-y"
              />
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>
                  {bodyText.trim() ? bodyText.trim().split(/\s+/).length : 0} words · {bodyText.length} / 5,000 chars
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={!bodyText.trim()}
                onClick={() => setStep(2)}
                className="px-6 py-3 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#48B07E] disabled:opacity-50 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Continue to Scope</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-6 sm:p-8 space-y-6 shadow-xs"
          >
            <div>
              <h2 className="text-xl font-bold text-[var(--text)] font-serif">
                2. Select Scope
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                Choose which governance checks to include in this review.
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-3.5 p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] cursor-pointer hover:border-[#2E7D5B] dark:hover:border-[#58C48F] transition-colors">
                <input
                  type="checkbox"
                  checked={useBrandRules}
                  onChange={(e) => setUseBrandRules(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded accent-[#2E7D5B] dark:accent-[#58C48F]"
                />
                <div>
                  <span className="text-sm font-bold text-[var(--text)] block">
                    Use Brand Rules
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    Evaluate copy against active tone, legal, and compliance rules in your workspace.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3.5 p-4 rounded-xl border border-[var(--border)] bg-[var(--background)] cursor-pointer hover:border-[#2E7D5B] dark:hover:border-[#58C48F] transition-colors">
                <input
                  type="checkbox"
                  checked={checkFactVault}
                  onChange={(e) => setCheckFactVault(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded accent-[#2E7D5B] dark:accent-[#58C48F]"
                />
                <div>
                  <span className="text-sm font-bold text-[var(--text)] block">
                    Check against Fact Vault
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    Verify statistics, certifications, and performance claims against approved evidence anchors.
                  </span>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={!useBrandRules && !checkFactVault}
                onClick={() => setStep(3)}
                className="px-6 py-3 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#48B07E] disabled:opacity-50 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Continue to Run Review</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-8 sm:p-12 text-center space-y-6 shadow-xs"
          >
            <div className="max-w-lg mx-auto space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2E7D5B]/10 dark:bg-[#58C48F]/15 text-[#2E7D5B] dark:text-[#58C48F] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ready to Analyze</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text)] font-serif">
                Run AI Compliance Review
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Scanning <strong className="text-[var(--text)]">{title || 'Untitled Draft'}</strong> ({bodyText.trim().split(/\s+/).length} words)
                {useBrandRules ? ' • Brand Rules' : ''}
                {checkFactVault ? ' • Fact Vault' : ''}
              </p>
            </div>

            <div className="py-4 flex justify-center">
              <button
                type="button"
                onClick={() => void handleRunAIReview()}
                disabled={isAnalyzing}
                className="bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xl font-semibold px-12 py-4 rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] inline-flex items-center gap-3 cursor-pointer disabled:opacity-70"
              >
                <Sparkles className="w-6 h-6" />
                <span>Run AI Review</span>
              </button>
            </div>

            <div className="flex justify-start pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-[var(--text)] font-serif">
                  4. Resolve Issues
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                  {issues.length === 0
                    ? 'No policy violations found. You can proceed directly to submission.'
                    : `${issues.length} issue${issues.length === 1 ? '' : 's'} detected across your draft.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {openSuggestions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleApplyAllSafeFixes()}
                    disabled={isApplyingSafeFixes}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>
                      {isApplyingSafeFixes ? 'Applying...' : 'Apply all safe fixes'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="px-5 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#48B07E] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Continue to Submit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {issues.length === 0 ? (
              <div className="bg-[var(--card)] rounded-2xl border border-emerald-500/30 p-10 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="text-lg font-bold text-[var(--text)]">Clean Scan</h3>
                <p className="text-sm text-[var(--text-muted)]">
                  Zero brand rule or Fact Vault violations were detected in this draft.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {renderIssueGroup('Blocking', '🔴', 'danger', blockingIssues)}
                {renderIssueGroup('Needs Review', '🟡', 'warning', needsReviewIssues)}
                {renderIssueGroup('Suggestions', '⚪', 'info', suggestionIssues)}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Re-run Review</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="px-6 py-3 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#48B07E] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Proceed to Submit</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 5 && (
          <motion.div
            key="step-5"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-8 sm:p-12 text-center space-y-6 shadow-xs"
          >
            {openBlockingCount === 0 ? (
              <>
                <div className="w-20 h-20 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-11 h-11 text-emerald-500" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 font-serif">
                    {contentStatus === 'APPROVED'
                      ? '✅ Approved'
                      : contentStatus === 'SUBMITTED_FOR_REVIEW'
                      ? '✅ Submitted for Review'
                      : '✅ Ready for Review'}
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    {contentStatus === 'APPROVED'
                      ? `Approved by ${approvedBy || 'Reviewer'}${approvedAt ? ` on ${approvedAt}` : ''}.`
                      : contentStatus === 'SUBMITTED_FOR_REVIEW'
                      ? 'This content has been submitted to the expert review queue. You will be notified of the final decision.'
                      : 'All blocking compliance issues are resolved. Submit this draft for expert review.'}
                  </p>
                  {contentStatus === 'APPROVED' && contentId && (
                    <div className="pt-1">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                        ✅ Approved by {approvedBy || 'Reviewer'}
                        {approvedAt ? ` on ${approvedAt}` : ''}
                      </span>
                    </div>
                  )}
                  {toastMessage && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{toastMessage}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {!isCreator && canApprove && contentStatus === 'SUBMITTED_FOR_REVIEW' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleReviewerDecision('APPROVED')}
                        disabled={isSubmitting || !contentId}
                        className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-md transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isSubmitting ? 'Saving...' : 'Approve'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReviewerDecision('REJECTED')}
                        disabled={isSubmitting || !contentId}
                        className="px-6 py-3 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <span>Request Changes</span>
                      </button>
                    </>
                  ) : contentStatus === 'APPROVED' && contentId ? (
                    <Link
                      href={`/dashboard/certificates/${encodeURIComponent(contentId)}`}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <Award className="w-4 h-4" />
                      <span>View Certificate</span>
                    </Link>
                  ) : submittedApproved || contentStatus === 'SUBMITTED_FOR_REVIEW' ? (
                    <Link
                      href={isCreator ? '/dashboard' : '/dashboard/approvals'}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>{isCreator ? 'Back to Overview' : 'View in Approvals'}</span>
                    </Link>
                  ) : isCreator ? (
                    <button
                      type="button"
                      onClick={() => void handleSubmitForApproval()}
                      disabled={isSubmitting || !contentId}
                      className="px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-base font-semibold shadow-md transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-4 h-4" />
                      <span>{isSubmitting ? 'Submitting...' : 'Submit for Review'}</span>
                    </button>
                  ) : null}
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-full bg-red-500/15 border-2 border-red-500/40 flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-11 h-11 text-red-500" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-2xl sm:text-3xl font-bold text-red-600 dark:text-red-400 font-serif">
                    ⚠️ {openBlockingCount}{' '}
                    {openBlockingCount === 1 ? 'blocker remains' : 'blockers remain'}. Resolve them to submit.
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    HIGH severity issues must be resolved before this draft can be approved for publication.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="px-6 py-3 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Resolve Blockers in Step 4</span>
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Closed-loop Rule Promotion Modal */}
      <PromoteRuleModal
        issue={promotingIssue}
        onClose={() => setPromotingIssue(null)}
        onPromoted={handleRulePromoted}
      />
    </div>
  );
}
