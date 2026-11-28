'use client';

import React, { useMemo, useState } from 'react';
import { computeWordDiff } from '@/lib/redline';
import {
  Columns2,
  AlignJustify,
  FileText,
  Sparkles,
  CheckCircle2,
  GitCompare,
} from 'lucide-react';

interface RedlineDiffViewerProps {
  originalText: string;
  currentText: string;
  proposedText: string;
  appliedDiffAvailable: boolean;
  proposedDiffAvailable: boolean;
  openIssuesCount: number;
  acceptedIssuesCount: number;
  isBusy?: boolean;
  onApplyAllFixes?: () => void;
}

type DiffViewMode = 'split' | 'unified' | 'clean';

export function RedlineDiffViewer({
  originalText,
  currentText,
  proposedText,
  appliedDiffAvailable,
  proposedDiffAvailable,
  openIssuesCount,
  acceptedIssuesCount,
  isBusy = false,
  onApplyAllFixes,
}: RedlineDiffViewerProps) {
  // Choose the most informative comparison by default:
  // If fixes were already applied, compare Original -> Current;
  // else if open fixes exist, preview Current -> Proposed Compliant Copy.
  const [compareSource, setCompareSource] = useState<'applied' | 'proposed'>(
    appliedDiffAvailable ? 'applied' : proposedDiffAvailable ? 'proposed' : 'applied'
  );
  const [viewMode, setViewMode] = useState<DiffViewMode>('split');

  const activeMode =
    compareSource === 'proposed' && proposedDiffAvailable
      ? 'proposed'
      : appliedDiffAvailable
      ? 'applied'
      : proposedDiffAvailable
      ? 'proposed'
      : 'applied';

  const leftText = activeMode === 'proposed' ? currentText : originalText;
  const rightText = activeMode === 'proposed' ? proposedText : currentText;

  const leftLabel =
    activeMode === 'proposed'
      ? 'Current Submitted Copy (With Open Flags)'
      : 'Original Draft (Pre-Fix Submission)';

  const rightLabel =
    activeMode === 'proposed'
      ? 'Proposed Compliant Copy (AI Suggested Fixes)'
      : 'Revised Compliant Copy (Applied Fixes)';

  const diff = useMemo(
    () => computeWordDiff(leftText, rightText),
    [leftText, rightText]
  );

  return (
    <div className="rounded-2xl bg-[var(--background)] border border-[var(--border)] overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--card)]/70 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
            <GitCompare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Redline Diff
          </span>

          {diff.hasChanges ? (
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 font-semibold">
                -{diff.wordsRemoved} words
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                +{diff.wordsAdded} words
              </span>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-3 h-3" />
              Unchanged Copy
            </span>
          )}

          {appliedDiffAvailable && proposedDiffAvailable && (
            <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--background)] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setCompareSource('applied')}
                className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                  activeMode === 'applied'
                    ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Applied ({acceptedIssuesCount})
              </button>
              <button
                type="button"
                onClick={() => setCompareSource('proposed')}
                className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                  activeMode === 'proposed'
                    ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Proposed Fixes ({openIssuesCount})
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {openIssuesCount > 0 && proposedDiffAvailable && onApplyAllFixes && (
            <button
              type="button"
              onClick={onApplyAllFixes}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-[11px] font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3 h-3" />
              Apply All Suggested Fixes
            </button>
          )}

          <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--background)] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-semibold transition-colors ${
                viewMode === 'split'
                  ? 'bg-[var(--card)] text-[var(--text)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
              title="Side-by-side comparison"
            >
              <Columns2 className="w-3 h-3" />
              Split
            </button>
            <button
              type="button"
              onClick={() => setViewMode('unified')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-semibold transition-colors ${
                viewMode === 'unified'
                  ? 'bg-[var(--card)] text-[var(--text)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
              title="Inline redline view"
            >
              <AlignJustify className="w-3 h-3" />
              Inline
            </button>
            <button
              type="button"
              onClick={() => setViewMode('clean')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-semibold transition-colors ${
                viewMode === 'clean'
                  ? 'bg-[var(--card)] text-[var(--text)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
              title="Clean current text"
            >
              <FileText className="w-3 h-3" />
              Clean
            </button>
          </div>
        </div>
      </div>

      {/* Diff Content Body */}
      {viewMode === 'split' && (
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
          {/* Left Pane: Original / Pre-Fix */}
          <div className="p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                {leftLabel}
              </span>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                BEFORE
              </span>
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-wrap break-words text-[var(--text)] max-h-64 overflow-y-auto pr-1">
              {diff.segments.map((seg, idx) => {
                if (seg.type === 'added') return null;
                if (seg.type === 'removed') {
                  return (
                    <del
                      key={idx}
                      className="bg-rose-500/15 text-rose-700 dark:text-rose-300 decoration-rose-500/70 rounded px-0.5 py-0.5"
                    >
                      {seg.text}
                    </del>
                  );
                }
                return <span key={idx}>{seg.text}</span>;
              })}
            </div>
          </div>

          {/* Right Pane: Compliant / Proposed */}
          <div className="p-4 space-y-2 bg-emerald-500/[0.02]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {rightLabel}
              </span>
              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                {activeMode === 'proposed' ? 'PREVIEW' : 'AFTER'}
              </span>
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-wrap break-words text-[var(--text)] max-h-64 overflow-y-auto pr-1">
              {diff.segments.map((seg, idx) => {
                if (seg.type === 'removed') return null;
                if (seg.type === 'added') {
                  return (
                    <ins
                      key={idx}
                      className="no-underline bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold rounded px-0.5 py-0.5"
                    >
                      {seg.text}
                    </ins>
                  );
                }
                return <span key={idx}>{seg.text}</span>;
              })}
            </div>
          </div>
        </div>
      )}

      {viewMode === 'unified' && (
        <div className="p-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Unified Legal Redline ({activeMode === 'proposed' ? 'Current → Proposed' : 'Original → Revised'})
          </div>
          <div className="text-sm leading-relaxed whitespace-pre-wrap break-words text-[var(--text)] max-h-64 overflow-y-auto pr-1">
            {diff.segments.map((seg, idx) => {
              if (seg.type === 'removed') {
                return (
                  <del
                    key={idx}
                    className="bg-rose-500/15 text-rose-700 dark:text-rose-300 decoration-rose-500/70 rounded px-0.5 mx-0.5"
                  >
                    {seg.text}
                  </del>
                );
              }
              if (seg.type === 'added') {
                return (
                  <ins
                    key={idx}
                    className="no-underline bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold rounded px-0.5 mx-0.5"
                  >
                    {seg.text}
                  </ins>
                );
              }
              return <span key={idx}>{seg.text}</span>;
            })}
          </div>
        </div>
      )}

      {viewMode === 'clean' && (
        <div className="p-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Current Clean Copy
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-[var(--text)] max-h-64 overflow-y-auto pr-1">
            {currentText}
          </p>
        </div>
      )}
    </div>
  );
}
