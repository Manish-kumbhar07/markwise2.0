'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Loader2,
  RotateCcw,
  Check,
  Info,
  BookOpen,
  FilePlus2,
  Save,
  Globe,
  Link2,
  Eye,
  Pencil,
  AlertTriangle,
  Square,
  GitBranch,
  Upload,
  FileText,
} from 'lucide-react';
import type {
  ReviewContentResult,
  ReviewIssueResult,
} from '@/app/actions/review';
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
}

interface ScannedSourceMeta {
  url: string;
  hostname: string;
  wordCount: number;
}

interface UploadedDocMeta {
  filename: string;
  format: string;
  wordCount: number;
  truncated: boolean;
}

function buildInitialAppliedMap(issues: ReviewIssueResult[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const iss of issues) {
    if (iss.status === 'ACCEPTED' || iss.status === 'RULE_CREATED') {
      map[iss.id] = true;
    }
  }
  return map;
}

function extractTargetDisplay(workspaceName: string, websiteUrl?: string): string {
  if (websiteUrl) {
    try {
      return new URL(websiteUrl).hostname;
    } catch {
      return websiteUrl;
    }
  }
  return workspaceName;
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

function isAbortError(err: unknown): boolean {
  return (
    (err instanceof DOMException && err.name === 'AbortError') ||
    (err instanceof Error && err.name === 'AbortError')
  );
}

export function ReviewView({
  initialContent,
  initialDrafts = [],
  workspaceName,
  websiteUrl,
}: ReviewViewProps) {
  const [drafts, setDrafts] = useState<DraftSummary[]>(initialDrafts);
  const [contentId, setContentId] = useState(initialContent.id);
  const [title, setTitle] = useState(initialContent.title || '');
  const [bodyText, setBodyText] = useState(initialContent.bodyText || '');
  const [issues, setIssues] = useState<ReviewIssueResult[]>(initialContent.issues || []);

  // Independent, non-blocking async states (never uses useTransition so dashboard navigation & buttons never freeze)
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isScanningUrl, setIsScanningUrl] = useState(false);
  const [isExtractingDoc, setIsExtractingDoc] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(false);

  const [appliedFixes, setAppliedFixes] = useState<Record<string, boolean>>(() =>
    buildInitialAppliedMap(initialContent.issues || [])
  );
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'error';
    text: string;
  } | null>(null);

  // Live Website URL & Document Upload Intake state
  const [intakeMode, setIntakeMode] = useState<'url' | 'document'>('url');
  const [scanUrlInput, setScanUrlInput] = useState(websiteUrl || '');
  const [scannedSource, setScannedSource] = useState<ScannedSourceMeta | null>(null);
  const [uploadedDoc, setUploadedDoc] = useState<UploadedDocMeta | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [editorMode, setEditorMode] = useState<'edit' | 'highlight'>('edit');
  const [promotingIssue, setPromotingIssue] = useState<PromoteIssueContext | null>(null);

  // AbortController & monotonic run token for instant, deterministic cancellation
  const activeControllerRef = useRef<AbortController | null>(null);
  const activeRunIdRef = useRef(0);
  const draftLoadControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopActiveProcess = useCallback((showStoppedNotice = false) => {
    const wasRunning = activeControllerRef.current !== null;
    activeRunIdRef.current += 1;
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
      activeControllerRef.current = null;
    }
    setIsAnalyzing(false);
    setIsScanningUrl(false);
    setIsExtractingDoc(false);
    if (showStoppedNotice && wasRunning) {
      setStatusMessage({
        type: 'info',
        text: 'Analysis stopped immediately. You can continue editing or navigate freely.',
      });
    }
  }, []);

  // Abort any in-flight scan immediately if user navigates away from this page
  useEffect(() => {
    return () => {
      activeControllerRef.current?.abort();
      draftLoadControllerRef.current?.abort();
    };
  }, []);

  const characterCount = bodyText.length;
  const wordCount = bodyText.trim() ? bodyText.trim().split(/\s+/).length : 0;
  const targetLabel = uploadedDoc
    ? uploadedDoc.filename
    : scannedSource
    ? scannedSource.hostname
    : extractTargetDisplay(workspaceName, websiteUrl);

  const openIssues = useMemo(
    () => issues.filter((iss) => !appliedFixes[iss.id]),
    [issues, appliedFixes]
  );

  const activeHighlightPhrases = useMemo(() => {
    const phrases: string[] = [];
    for (const iss of openIssues) {
      const phrase = extractPhraseForIssue(iss, bodyText);
      if (phrase && !phrases.some((p) => p.toLowerCase() === phrase.toLowerCase())) {
        phrases.push(phrase);
      }
    }
    return phrases;
  }, [openIssues, bodyText]);

  const handleNewDraft = () => {
    stopActiveProcess(false);
    draftLoadControllerRef.current?.abort();
    setIsLoadingDraft(false);
    setContentId('');
    setTitle('');
    setBodyText('');
    setIssues([]);
    setAppliedFixes({});
    setScannedSource(null);
    setUploadedDoc(null);
    setEditorMode('edit');
    setStatusMessage(null);
  };

  const handleSelectDraft = async (selectedId: string) => {
    stopActiveProcess(false);
    if (!selectedId) {
      handleNewDraft();
      return;
    }

    draftLoadControllerRef.current?.abort();
    const controller = new AbortController();
    draftLoadControllerRef.current = controller;

    setStatusMessage(null);
    setScannedSource(null);
    setUploadedDoc(null);
    setIsLoadingDraft(true);

    try {
      const res = await fetch(
        `/api/review/draft?contentId=${encodeURIComponent(selectedId)}`,
        {
          method: 'GET',
          credentials: 'include',
          signal: controller.signal,
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load draft.');
      }
      if (controller.signal.aborted) return;

      setContentId(data.id);
      setTitle(data.title || '');
      setBodyText(data.bodyText || '');
      setIssues(Array.isArray(data.issues) ? data.issues : []);
      setAppliedFixes(buildInitialAppliedMap(Array.isArray(data.issues) ? data.issues : []));
      setEditorMode('edit');
    } catch (err: unknown) {
      if (isAbortError(err)) return;
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load draft.',
      });
    } finally {
      if (draftLoadControllerRef.current === controller) {
        draftLoadControllerRef.current = null;
        setIsLoadingDraft(false);
      }
    }
  };

  const handleSaveDraft = async () => {
    if (!bodyText.trim() && !title.trim()) {
      setStatusMessage({ type: 'error', text: 'Enter a title or copy before saving a draft.' });
      return;
    }

    setStatusMessage(null);
    setIsSaving(true);
    try {
      const cleanTitle = title.trim() || 'Untitled Draft';
      const res = await fetch('/api/review/draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          contentId: contentId || undefined,
          title: cleanTitle,
          bodyText,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save draft.');
      }

      if (!contentId) {
        setContentId(data.id);
        setTitle(data.title);
        setDrafts((prev) => [
          { id: data.id, title: data.title, status: data.status },
          ...prev.filter((d) => d.id !== data.id),
        ]);
      } else {
        setDrafts((prev) =>
          prev.map((d) =>
            d.id === contentId ? { ...d, title: cleanTitle, status: 'DRAFT' } : d
          )
        );
      }
      setStatusMessage({ type: 'info', text: 'Draft saved to workspace.' });
    } catch (err: unknown) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save draft.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const runReviewForCopy = async (
    draftId: string,
    copy: string,
    draftTitle: string,
    existingController?: AbortController,
    existingRunId?: number
  ) => {
    let controller = existingController;
    let runId = existingRunId;

    if (!controller || typeof runId !== 'number') {
      stopActiveProcess(false);
      controller = new AbortController();
      activeControllerRef.current = controller;
      runId = ++activeRunIdRef.current;
    }

    setIsAnalyzing(true);

    try {
      const cleanTitle = draftTitle.trim() || 'Untitled Review Draft';
      const res = await fetch('/api/review/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        signal: controller.signal,
        body: JSON.stringify({
          contentId: draftId || undefined,
          title: cleanTitle,
          bodyText: copy,
        }),
      });

      const payload = await res.json().catch(() => ({}));

      // Ignore stale or canceled responses
      if (runId !== activeRunIdRef.current || controller.signal.aborted) {
        return;
      }

      if (!res.ok) {
        throw new Error(payload.error || 'Failed to complete AI review.');
      }

      const detected: ReviewIssueResult[] = Array.isArray(payload.issues)
        ? payload.issues
        : [];
      const activeId: string = payload.contentId || draftId;
      const savedTitle: string = payload.title || cleanTitle;

      setContentId(activeId);
      setTitle(savedTitle);
      setIssues(detected);
      setAppliedFixes({});
      setDrafts((prev) => {
        const exists = prev.some((d) => d.id === activeId);
        if (exists) {
          return prev.map((d) =>
            d.id === activeId ? { ...d, title: savedTitle, status: 'IN_REVIEW' } : d
          );
        }
        return [{ id: activeId, title: savedTitle, status: 'IN_REVIEW' }, ...prev];
      });

      if (detected.length === 0) {
        setStatusMessage({
          type: 'info',
          text: 'Clean scan! Zero policy violations detected.',
        });
        setEditorMode('edit');
      } else {
        setStatusMessage({
          type: 'info',
          text: `Review complete: ${detected.length} policy issue${detected.length > 1 ? 's' : ''} flagged.`,
        });
        setEditorMode('highlight');
      }
    } catch (err: unknown) {
      if (isAbortError(err) || runId !== activeRunIdRef.current) {
        return;
      }
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to complete AI review.',
      });
    } finally {
      if (runId === activeRunIdRef.current) {
        setIsAnalyzing(false);
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
      }
    }
  };

  const handleRunReview = () => {
    if (!bodyText.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter draft copy or scan a live URL to analyze.',
      });
      return;
    }
    setStatusMessage(null);
    void runReviewForCopy(contentId, bodyText, title);
  };

  const handleScanLiveUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetUrl = scanUrlInput.trim();
    if (!targetUrl) {
      setStatusMessage({ type: 'error', text: 'Please enter a public website URL to scan.' });
      return;
    }

    stopActiveProcess(false);
    const controller = new AbortController();
    activeControllerRef.current = controller;
    const runId = ++activeRunIdRef.current;

    setIsScanningUrl(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/review/scan-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        signal: controller.signal,
        body: JSON.stringify({ url: targetUrl }),
      });

      const payload = await res.json().catch(() => ({}));

      if (runId !== activeRunIdRef.current || controller.signal.aborted) {
        return;
      }

      if (!res.ok) {
        throw new Error(payload.error || 'Could not extract content from that URL.');
      }

      const webTitle = `Web Scan: ${payload.title || payload.hostname}`;
      const extractedCopy: string = payload.extractedText || '';

      setTitle(webTitle);
      setBodyText(extractedCopy);
      setContentId('');
      setIssues([]);
      setAppliedFixes({});
      setUploadedDoc(null);
      setScannedSource({
        url: payload.finalUrl || targetUrl,
        hostname: payload.hostname || targetUrl,
        wordCount: payload.wordCount || 0,
      });
      setIsScanningUrl(false);

      // Immediately continue with abortable AI policy analysis using the same controller & runId
      await runReviewForCopy('', extractedCopy, webTitle, controller, runId);
    } catch (err: unknown) {
      if (isAbortError(err) || runId !== activeRunIdRef.current) {
        return;
      }
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to scan live URL.',
      });
      setIsScanningUrl(false);
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
      }
    }
  };

  const handleUploadDocument = async (file: File) => {
    const ext = file.name.toLowerCase();
    if (
      !ext.endsWith('.pdf') &&
      !ext.endsWith('.docx') &&
      !ext.endsWith('.md') &&
      !ext.endsWith('.markdown') &&
      !ext.endsWith('.txt')
    ) {
      setStatusMessage({
        type: 'error',
        text: 'Unsupported file format. Please upload a PDF, DOCX, Markdown (.md), or TXT file.',
      });
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setStatusMessage({
        type: 'error',
        text: 'Document exceeds the 4 MB limit. Please upload a smaller file.',
      });
      return;
    }

    stopActiveProcess(false);
    const controller = new AbortController();
    activeControllerRef.current = controller;
    const runId = ++activeRunIdRef.current;

    setIsExtractingDoc(true);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/review/extract-document', {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        signal: controller.signal,
        body: formData,
      });

      const payload = await res.json().catch(() => ({}));
      if (runId !== activeRunIdRef.current || controller.signal.aborted) {
        return;
      }

      if (!res.ok) {
        throw new Error(payload.error || 'Could not extract text from uploaded document.');
      }

      const docTitle = `Doc Scan: ${payload.title || file.name}`;
      const extractedCopy: string = payload.extractedText || '';

      setTitle(docTitle);
      setBodyText(extractedCopy);
      setContentId('');
      setIssues([]);
      setAppliedFixes({});
      setScannedSource(null);
      setUploadedDoc({
        filename: payload.filename || file.name,
        format: payload.format || 'DOC',
        wordCount: payload.wordCount || 0,
        truncated: Boolean(payload.truncated),
      });
      setIsExtractingDoc(false);

      // Immediately launch abortable AI compliance scan on the extracted document copy
      await runReviewForCopy('', extractedCopy, docTitle, controller, runId);
    } catch (err: unknown) {
      if (isAbortError(err) || runId !== activeRunIdRef.current) {
        return;
      }
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to process uploaded document.',
      });
      setIsExtractingDoc(false);
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
      }
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleApplyFix = async (issue: ReviewIssueResult) => {
    if (!issue.suggestedFix) return;

    const matchingPhrase = extractPhraseForIssue(issue, bodyText);
    let updatedText = bodyText;

    if (matchingPhrase) {
      const escaped = matchingPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      updatedText = bodyText.replace(new RegExp(escaped, 'i'), issue.suggestedFix);
    } else {
      updatedText = `${bodyText.trim()}\n\n${issue.suggestedFix}`;
    }

    setBodyText(updatedText);
    setAppliedFixes((prev) => ({ ...prev, [issue.id]: true }));
    setIssues((prev) =>
      prev.map((item) => (item.id === issue.id ? { ...item, status: 'ACCEPTED' } : item))
    );

    try {
      await fetch('/api/review/draft', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'include',
        body: JSON.stringify({
          issueId: issue.id,
          newText: updatedText,
        }),
      });
    } catch (err) {
      console.error('Failed to persist applied fix:', err);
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
    setStatusMessage({
      type: 'info',
      text: outcome.upgraded
        ? `Closed-loop learning active: Upgraded "${outcome.rule.title}" to v${outcome.rule.version}.0.`
        : `Closed-loop learning active: Codified "${outcome.rule.title}" (v1.0) into your Brand Rules Engine.`,
    });
  };

  const handleClearEditor = () => {
    stopActiveProcess(false);
    setBodyText('');
    setTitle('');
    setIssues([]);
    setAppliedFixes({});
    setScannedSource(null);
    setUploadedDoc(null);
    setEditorMode('edit');
    setStatusMessage(null);
  };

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

  const renderHighlightedCopy = () => {
    if (!bodyText.trim()) {
      return (
        <span className="text-[var(--text-muted)] italic">
          No draft copy entered yet.
        </span>
      );
    }
    if (activeHighlightPhrases.length === 0) {
      return bodyText;
    }

    const escapedList = activeHighlightPhrases
      .slice()
      .sort((a, b) => b.length - a.length)
      .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escapedList.join('|')})`, 'gi');
    const parts = bodyText.split(regex);

    return parts.map((segment, idx) => {
      const isFlagged = activeHighlightPhrases.some(
        (p) => p.toLowerCase() === segment.toLowerCase()
      );
      if (isFlagged) {
        return (
          <mark
            key={idx}
            className="px-1 py-0.5 rounded bg-[#4A5C6A]/20 text-[#C84A1E] dark:text-[#4A5C6A] border-b-2 border-[#4A5C6A] font-semibold"
          >
            {segment}
          </mark>
        );
      }
      return <React.Fragment key={idx}>{segment}</React.Fragment>;
    });
  };

  const isBusy = isAnalyzing || isScanningUrl || isExtractingDoc;

  return (
    <div className="space-y-6">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Policy Review Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] font-serif">
            Content Pre-Publish Review
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Scan live website URLs or draft marketing copy against your active Brand Rules and Fact Vault.
          </p>
        </div>

        {/* Action Controls — always responsive, never frozen */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleNewDraft}
            className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-xs font-semibold text-[var(--text)] transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Start a new blank draft"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>New Draft</span>
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSaving || (!bodyText.trim() && !title.trim())}
            className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-xs font-semibold text-[var(--text)] transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-50"
            title="Save draft to workspace"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleClearEditor}
            className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-xs font-semibold text-[var(--text)] transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Clear current editor and immediately stop any active scan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          {/* Instant Stop Button when scanning or analyzing */}
          {isBusy ? (
            <div className="inline-flex items-center gap-2">
              <div className="px-4 py-2.5 rounded-xl bg-[#11212D]/90 dark:bg-emerald-500/20 text-white dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-300 dark:text-emerald-400" />
                <span>
                  {isScanningUrl
                    ? 'Fetching Webpage...'
                    : isExtractingDoc
                    ? 'Extracting Document...'
                    : 'Analyzing Policies...'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => stopActiveProcess(true)}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Immediately stop the active scan or AI review"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            </div>
          ) : (
            <motion.button
              type="button"
              onClick={handleRunReview}
              disabled={!bodyText.trim()}
              whileHover={bodyText.trim() ? { scale: 1.02 } : {}}
              whileTap={bodyText.trim() ? { scale: 0.98 } : {}}
              className="relative px-5 py-2.5 rounded-xl bg-[#11212D] dark:bg-emerald-500 hover:bg-[#253745] dark:hover:bg-emerald-400 text-white dark:text-gray-950 text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-4 h-4" />
              <span>Run AI Review</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* 2. Multi-Source Intake Card: Live Website URL Scanner & Document Upload (PDF / DOCX / MD) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              {intakeMode === 'url' ? (
                <Globe className="w-4 h-4" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--text)]">
                {intakeMode === 'url'
                  ? 'Live Website Compliance Scanner'
                  : 'Document Compliance Scanner (PDF · DOCX · MD)'}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {intakeMode === 'url'
                  ? 'Enter any public webpage URL to extract live marketing copy and audit it instantly.'
                  : 'Drop a press release, pitch deck PDF, Word doc, or Markdown brief to extract and audit automatically.'}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[var(--background)] border border-[var(--border)] self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setIntakeMode('url')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                intakeMode === 'url'
                  ? 'bg-[#11212D] dark:bg-emerald-500 text-white dark:text-gray-950 shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Live URL</span>
            </button>
            <button
              type="button"
              onClick={() => setIntakeMode('document')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                intakeMode === 'document'
                  ? 'bg-[#11212D] dark:bg-emerald-500 text-white dark:text-gray-950 shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Doc</span>
            </button>
          </div>
        </div>

        {intakeMode === 'url' ? (
          <form onSubmit={handleScanLiveUrl} className="space-y-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={scanUrlInput}
                  onChange={(e) => setScanUrlInput(e.target.value)}
                  placeholder="https://yourcompany.com/pricing"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#11212D]/20 dark:focus:ring-emerald-400/20"
                />
              </div>

              {isScanningUrl ? (
                <button
                  type="button"
                  onClick={() => stopActiveProcess(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop Fetch</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!scanUrlInput.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#11212D] dark:bg-emerald-500 hover:bg-[#253745] dark:hover:bg-emerald-400 text-white dark:text-gray-950 text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Fetch &amp; Scan Live Page</span>
                </button>
              )}
            </div>

            {websiteUrl && scanUrlInput !== websiteUrl && (
              <button
                type="button"
                onClick={() => setScanUrlInput(websiteUrl)}
                className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Use Workspace Website ({extractTargetDisplay(workspaceName, websiteUrl)})
              </button>
            )}
          </form>
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFile(false);
              const droppedFile = e.dataTransfer.files?.[0];
              if (droppedFile) {
                void handleUploadDocument(droppedFile);
              }
            }}
            className={`p-4 rounded-2xl border-2 border-dashed transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isDraggingFile
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-[var(--border)] bg-[var(--background)]/70 hover:border-emerald-500/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.md,.markdown,.txt"
              onChange={(e) => {
                const chosen = e.target.files?.[0];
                if (chosen) {
                  void handleUploadDocument(chosen);
                }
              }}
              className="hidden"
            />

            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                {isExtractingDoc ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--text)]">
                  {isExtractingDoc
                    ? 'Extracting clean copy from your document...'
                    : 'Drag & drop a PDF, DOCX, Markdown, or TXT file here'}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Max 4 MB • Automatically parses content and runs Brand Rules &amp; Fact Vault review
                </p>
              </div>
            </div>

            {isExtractingDoc ? (
              <button
                type="button"
                onClick={() => stopActiveProcess(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Upload</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#11212D] dark:bg-emerald-500 hover:bg-[#253745] dark:hover:bg-emerald-400 text-white dark:text-gray-950 text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Browse &amp; Scan File</span>
              </button>
            )}
          </div>
        )}

        {scannedSource && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-emerald-700 dark:text-emerald-400 pt-0.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              Extracted <strong>{scannedSource.wordCount} words</strong> live from{' '}
              <span className="font-mono underline">{scannedSource.hostname}</span>
            </span>
          </div>
        )}

        {uploadedDoc && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-emerald-700 dark:text-emerald-400 pt-0.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              Extracted <strong>{uploadedDoc.wordCount} words</strong> from{' '}
              <span className="font-mono font-semibold">{uploadedDoc.filename}</span> (
              {uploadedDoc.format})
              {uploadedDoc.truncated ? ' — trimmed to first 5,000 characters for review.' : ''}
            </span>
          </div>
        )}
      </div>

      {/* Draft Switcher (only shown if workspace has saved drafts) */}
      {drafts.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--text-muted)]">Saved Drafts:</span>
          <select
            value={contentId}
            onChange={(e) => void handleSelectDraft(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[#11212D] dark:focus:ring-emerald-400 cursor-pointer max-w-xs"
          >
            <option value="">+ Start New Blank Draft</option>
            {drafts.map((draft) => (
              <option key={draft.id} value={draft.id}>
                {draft.title} ({draft.status})
              </option>
            ))}
          </select>
          {isLoadingDraft && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
              <Loader2 className="w-3 h-3 animate-spin" />
              Loading...
            </span>
          )}
        </div>
      )}

      {statusMessage && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-medium flex items-center gap-2 ${
            statusMessage.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
          }`}
        >
          {statusMessage.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <Info className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* 3. Split Screen Layout: 60% Editor (3 cols), 40% Issues Panel (2 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* LEFT COLUMN: Editor (60%) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-6 sm:p-7 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-4 transition-colors">
            {/* Draft Title Input */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                Draft Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter draft headline..."
                className="w-full text-lg sm:text-xl font-bold font-serif text-[var(--text)] bg-transparent border-b border-[var(--border)] focus:outline-none focus:border-[#11212D] dark:focus:border-emerald-400 py-1 transition-colors"
              />
            </div>

            {/* Editor Mode Switcher + Copy Surface */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-[var(--text)]">
                    Website &amp; Marketing Draft Copy
                  </label>
                  {activeHighlightPhrases.length > 0 && (
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[10px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setEditorMode('highlight')}
                        className={`px-2 py-0.5 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          editorMode === 'highlight'
                            ? 'bg-[#4A5C6A] text-white'
                            : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <Eye className="w-3 h-3" />
                        <span>Highlighted ({activeHighlightPhrases.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorMode('edit')}
                        className={`px-2 py-0.5 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          editorMode === 'edit'
                            ? 'bg-[#11212D] dark:bg-emerald-500 text-white dark:text-gray-950'
                            : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                  <span>{wordCount} words</span>
                  <span>•</span>
                  <span>{characterCount} / 5000 chars</span>
                </div>
              </div>

              {editorMode === 'highlight' && activeHighlightPhrases.length > 0 ? (
                <div className="w-full min-h-[280px] max-h-[420px] overflow-y-auto p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--background)] text-sm text-[var(--text)] leading-relaxed whitespace-pre-wrap font-sans shadow-inner">
                  {renderHighlightedCopy()}
                </div>
              ) : (
                <textarea
                  rows={12}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  placeholder="Paste or write your website or marketing copy here, or scan a live URL above..."
                  className="w-full p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--background)] text-sm text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#11212D] dark:focus:ring-emerald-400 transition-colors leading-relaxed resize-y font-sans shadow-inner"
                />
              )}
            </div>

            {/* Quick Context Helper */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border)]">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Deterministic pre-publish verification</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] px-2.5 py-0.5 rounded-md bg-[var(--background)] border border-[var(--border)] text-[var(--text)]">
                <Globe className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>Target: {targetLabel}</span>
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Issues Panel (40%) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-4 transition-colors">
            {/* Panel Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#4A5C6A]" />
                <h3 className="text-base font-bold text-[var(--text)] font-serif">
                  Detected Policy Issues
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#4A5C6A]/10 text-[#4A5C6A] border border-[#4A5C6A]/20">
                {openIssues.length} Open
              </span>
            </div>

            {/* Live Non-Blocking Progress Banner inside Issues Panel */}
            {isBusy && (
              <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--text)]">
                      {isScanningUrl
                        ? 'Fetching live webpage copy...'
                        : isExtractingDoc
                        ? 'Parsing uploaded document copy...'
                        : 'Checking copy against rules & Fact Vault...'}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Other dashboard tabs and controls stay active.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => stopActiveProcess(true)}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" />
                  Stop
                </button>
              </div>
            )}

            {/* Issue Cards */}
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {issues.map((issue, index) => {
                  const isFixed = !!appliedFixes[issue.id];

                  return (
                    <motion.div
                      key={issue.id}
                      layout
                      initial={{ opacity: 0, x: 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 30, scale: 0.95 }}
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 26,
                        delay: index * 0.06,
                      }}
                      className={`p-5 rounded-2xl border transition-all space-y-3.5 ${
                        isFixed
                          ? 'bg-emerald-500/5 border-emerald-500/25 opacity-80'
                          : 'bg-[var(--background)]/70 hover:bg-[var(--background)] border-[var(--border)] shadow-xs'
                      }`}
                    >
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getSeverityBadge(
                            issue.severity
                          )}`}
                        >
                          {issue.severity}
                        </span>

                        <span className="text-xs font-semibold text-[var(--text)] truncate max-w-[200px]">
                          {issue.ruleTitle || 'Brand Constraint'}
                        </span>
                      </div>

                      {/* Flagged Phrase Pill if present */}
                      {issue.flaggedPhrase && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#4A5C6A]/10 border border-[#4A5C6A]/25 text-[11px] font-medium text-[#C84A1E] dark:text-[#4A5C6A]">
                          <span>Flagged:</span>
                          <span className="font-mono">&ldquo;{issue.flaggedPhrase}&rdquo;</span>
                        </div>
                      )}

                      {/* Explanation */}
                      <p className="text-xs text-[var(--text)] leading-relaxed">
                        {issue.why}
                      </p>

                      {/* Suggested Compliant Fix Box */}
                      {issue.suggestedFix && (
                        <div className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                              <Sparkles className="w-3 h-3" />
                              <span>Suggested Compliant Revision</span>
                            </span>
                          </div>

                          <p className="text-xs font-mono text-[var(--text)] leading-relaxed bg-[var(--background)]/80 p-2.5 rounded-lg border border-[var(--border)]">
                            &quot;{issue.suggestedFix}&quot;
                          </p>

                          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                            {isFixed && issue.status === 'RULE_CREATED' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                                <GitBranch className="w-3.5 h-3.5" />
                                <span>Codified in Brand Rules</span>
                              </span>
                            )}

                            {isFixed && issue.status !== 'RULE_CREATED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPromotingIssue({
                                    id: issue.id,
                                    flaggedPhrase: issue.flaggedPhrase,
                                    explanation: issue.why,
                                    suggestedFix: issue.suggestedFix,
                                    severity: issue.severity,
                                    draftTitle: title || 'Untitled Draft',
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                                title="Generalize this accepted fix into a versioned Brand Rule"
                              >
                                <GitBranch className="w-3.5 h-3.5" />
                                <span>Promote to Brand Rule</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => void handleApplyFix(issue)}
                              disabled={isFixed}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                                isFixed
                                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 cursor-default'
                                  : 'bg-[#11212D] dark:bg-emerald-500 hover:bg-[#253745] dark:hover:bg-emerald-400 text-white dark:text-gray-950 shadow-2xs active:scale-95'
                              }`}
                            >
                              {isFixed ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Applied to Draft</span>
                                </>
                              ) : (
                                <>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                  <span>Apply Fix</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Clean Empty State */}
              {issues.length === 0 && !isBusy && (
                <div className="p-8 text-center rounded-2xl bg-[var(--background)]/50 border border-dashed border-[var(--border)] space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-5 h-5 stroke-[2]" />
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-[var(--text)]">
                    No Policy Flags Detected
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] max-w-xs mx-auto">
                    Scan a live webpage URL above or click &quot;Run AI Review&quot; to check your draft against active workspace rules and Fact Vault evidence.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Closed-Loop Promotion Modal */}
      <PromoteRuleModal
        issue={promotingIssue}
        onClose={() => setPromotingIssue(null)}
        onPromoted={handleRulePromoted}
      />
    </div>
  );
}

export default ReviewView;
