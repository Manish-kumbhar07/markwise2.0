'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import type { ApprovalContentItem } from '@/app/actions/approvals';
import { computeWordDiff } from '@/lib/redline';
import {
  ShieldCheck,
  X,
  Download,
  FileJson,
  Printer,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Fingerprint,
  Scale,
  FileText,
} from 'lucide-react';

interface CertificateModalProps {
  item: ApprovalContentItem | null;
  workspaceName: string;
  reviewerEmail: string;
  onClose: () => void;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 44) || 'draft'
  );
}

function formatReadableDate(iso?: string): string {
  if (!iso) return new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

export function CertificateModal({
  item,
  workspaceName,
  reviewerEmail,
  onClose,
}: CertificateModalProps) {
  const [copiedHash, setCopiedHash] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingJson, setIsExportingJson] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const diffStats = useMemo(() => {
    if (!item) return null;
    return computeWordDiff(item.originalText, item.bodyText);
  }, [item]);

  if (!item) return null;

  const isApproved = item.status === 'APPROVED';
  const isRejected = item.status === 'REJECTED';
  const verdictLabel = isApproved
    ? 'VERIFIED COMPLIANCE SIGN-OFF'
    : isRejected
    ? 'REVISIONS REQUESTED'
    : 'PRE-APPROVAL AUDIT CERTIFICATE';

  const certId = item.certificateId || `MW-CERT-${item.id.slice(0, 8).toUpperCase()}`;
  const hash = item.integrityHash || 'Pending cryptographic fingerprint';
  const signer = item.signedOffBy || reviewerEmail;
  const timestamp = formatReadableDate(item.signedOffAt);

  const handleCopyHash = async () => {
    if (!item.integrityHash) return;
    try {
      await navigator.clipboard.writeText(item.integrityHash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    } catch {
      setExportError('Could not copy fingerprint to clipboard.');
    }
  };

  const handleDownloadJson = async () => {
    setExportError(null);
    setIsExportingJson(true);
    try {
      const response = await fetch(
        `/api/approvals/${encodeURIComponent(item.id)}/certificate?download=1`,
        {
          method: 'GET',
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
        }
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to download JSON audit report.');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `markwise-audit-${slugify(item.title)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Unable to export JSON audit report.'
      );
    } finally {
      setIsExportingJson(false);
    }
  };

  const handleDownloadPdf = () => {
    setExportError(null);
    setIsExportingPdf(true);
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 44;
      const contentWidth = pageWidth - margin * 2;
      let y = 0;

      const ensureSpace = (needed: number) => {
        if (y + needed > pageHeight - 54) {
          doc.addPage();
          y = 48;
        }
      };

      // Deep Evergreen Forest Header Banner (#143C2B)
      doc.setFillColor(20, 60, 43);
      doc.rect(0, 0, pageWidth, 108, 'F');

      // Botanical Emerald Accent Strip (#2E7D5B)
      doc.setFillColor(46, 125, 91);
      doc.rect(0, 108, pageWidth, 4, 'F');

      doc.setTextColor(236, 244, 239);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('MARKWISE ENTERPRISE BRAND GOVERNANCE', margin, 36);

      doc.setFontSize(20);
      doc.text('Compliance Sign-Off Certificate', margin, 64);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(167, 236, 197);
      doc.text(`Certificate ID: ${certId}   |   Workspace: ${workspaceName}`, margin, 86);

      // Verdict Badge on right of banner
      const badgeColor: [number, number, number] = isApproved
        ? [16, 185, 129]
        : isRejected
        ? [225, 29, 72]
        : [245, 158, 11];
      doc.setFillColor(...badgeColor);
      doc.roundedRect(pageWidth - margin - 148, 34, 148, 26, 4, 4, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      const shortVerdict = isApproved
        ? 'APPROVED & CLEARED'
        : isRejected
        ? 'REVISIONS REQUESTED'
        : 'PRE-APPROVAL AUDIT';
      doc.text(shortVerdict, pageWidth - margin - 74, 50, { align: 'center' });

      y = 136;

      // Document Title & Metadata Summary Box
      doc.setFillColor(247, 242, 232);
      doc.setDrawColor(225, 216, 200);
      doc.roundedRect(margin, y, contentWidth, 94, 6, 6, 'FD');

      doc.setTextColor(84, 91, 78);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('AUDITED CONTENT ASSET', margin + 16, y + 20);

      doc.setTextColor(36, 40, 32);
      doc.setFontSize(13);
      const titleLines = doc.splitTextToSize(item.title, contentWidth - 150);
      doc.text(titleLines[0] || item.title, margin + 16, y + 38);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(84, 91, 78);
      doc.text(`Reviewer / Signer: ${signer}`, margin + 16, y + 58);
      doc.text(`Timestamp: ${timestamp}`, margin + 16, y + 73);
      doc.text(
        `Rules Checked: ${item.rulesEvaluated ?? 0}   |   Fact Anchors: ${item.factsEvaluated ?? 0}`,
        margin + 240,
        y + 58
      );
      doc.text(
        `Redline Delta: -${diffStats?.wordsRemoved ?? 0} / +${diffStats?.wordsAdded ?? 0} words`,
        margin + 240,
        y + 73
      );

      // Compliance Score Callout
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(pageWidth - margin - 104, y + 14, 88, 66, 6, 6, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(
        item.complianceScore >= 85 ? 18 : item.complianceScore >= 60 ? 217 : 225,
        item.complianceScore >= 85 ? 115 : item.complianceScore >= 60 ? 119 : 29,
        item.complianceScore >= 85 ? 77 : item.complianceScore >= 60 ? 6 : 72
      );
      doc.text(`${item.complianceScore}%`, pageWidth - margin - 60, y + 46, {
        align: 'center',
      });
      doc.setFontSize(7.5);
      doc.setTextColor(84, 91, 78);
      doc.text('COMPLIANCE SCORE', pageWidth - margin - 60, y + 64, {
        align: 'center',
      });

      y += 116;

      // Cryptographic Integrity Fingerprint
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(17, 33, 45);
      doc.text('SHA-256 CONTENT & AUDIT FINGERPRINT', margin, y);
      y += 12;
      doc.setFillColor(244, 246, 245);
      doc.setDrawColor(215, 224, 220);
      doc.roundedRect(margin, y, contentWidth, 26, 4, 4, 'FD');
      doc.setFont('courier', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(36, 40, 32);
      doc.text(hash, margin + 10, y + 16);
      y += 44;

      // Final Verified Copy Section
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(17, 33, 45);
      doc.text('APPROVED / AUDITED COPY TEXT', margin, y);
      y += 14;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(36, 40, 32);
      const finalCopyLines = doc.splitTextToSize(
        item.bodyText.slice(0, 1800) + (item.bodyText.length > 1800 ? '...' : ''),
        contentWidth - 20
      );
      const copyBoxHeight = Math.min(220, finalCopyLines.length * 13 + 22);
      ensureSpace(copyBoxHeight + 16);
      doc.setFillColor(255, 252, 246);
      doc.setDrawColor(232, 223, 208);
      doc.roundedRect(margin, y, contentWidth, copyBoxHeight, 5, 5, 'FD');
      doc.text(finalCopyLines.slice(0, 15), margin + 10, y + 18);
      y += copyBoxHeight + 22;

      // Governance Issues & Rule Citations Audit Trail
      ensureSpace(64);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(17, 33, 45);
      doc.text(
        `RULE CITATIONS & ISSUE RESOLUTION TRAIL (${item.issues.length} TOTAL  |  ${item.acceptedIssuesCount} RESOLVED  |  ${item.openIssuesCount} OPEN)`,
        margin,
        y
      );
      y += 14;

      if (item.issues.length === 0) {
        doc.setFillColor(236, 253, 245);
        doc.setDrawColor(167, 243, 208);
        doc.roundedRect(margin, y, contentWidth, 34, 4, 4, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(6, 95, 70);
        doc.text(
          'Zero brand or compliance violations detected across active rules and verified Fact Vault entries.',
          margin + 12,
          y + 21
        );
        y += 50;
      } else {
        for (const iss of item.issues) {
          const ruleLine = `${iss.ruleTitle}${iss.ruleVersion ? ` (v${iss.ruleVersion})` : ''}  •  ${iss.severity} SEVERITY  •  STATUS: ${iss.status}`;
          const whyLines = doc.splitTextToSize(`Finding: ${iss.explanation}`, contentWidth - 24);
          const fixLines = doc.splitTextToSize(`Resolution / Fix: ${iss.suggestedFix}`, contentWidth - 24);
          const cardH = 26 + whyLines.length * 11.5 + fixLines.length * 11.5 + 14;
          ensureSpace(cardH + 10);

          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(225, 220, 210);
          doc.roundedRect(margin, y, contentWidth, cardH, 4, 4, 'FD');

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.5);
          const isIssueResolved =
            iss.status === 'ACCEPTED' || iss.status === 'RULE_CREATED';
          doc.setTextColor(
            isIssueResolved ? 6 : 180,
            isIssueResolved ? 95 : 83,
            isIssueResolved ? 70 : 9
          );
          doc.text(ruleLine, margin + 12, y + 16);

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(36, 40, 32);
          doc.text(whyLines, margin + 12, y + 31);

          const fixY = y + 31 + whyLines.length * 11.5 + 4;
          doc.setTextColor(18, 95, 68);
          doc.text(fixLines, margin + 12, fixY);

          y += cardH + 8;
        }
      }

      // Reviewer Sign-Off Notes
      if (item.reviewerNote) {
        ensureSpace(70);
        y += 6;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(17, 33, 45);
        doc.text('REVIEWER SIGN-OFF NOTE', margin, y);
        y += 12;
        const noteLines = doc.splitTextToSize(item.reviewerNote, contentWidth - 20);
        const noteH = noteLines.length * 12 + 20;
        doc.setFillColor(247, 242, 232);
        doc.setDrawColor(225, 216, 200);
        doc.roundedRect(margin, y, contentWidth, noteH, 4, 4, 'FD');
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(36, 40, 32);
        doc.text(noteLines, margin + 10, y + 16);
        y += noteH + 16;
      }

      // Footer on every page
      const totalPages = doc.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setDrawColor(225, 216, 200);
        doc.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(120, 126, 114);
        doc.text(
          `Generated by Markwise Brand Governance • Certificate ${certId}`,
          margin,
          pageHeight - 22
        );
        doc.text(
          `Page ${p} of ${totalPages}`,
          pageWidth - margin,
          pageHeight - 22,
          { align: 'right' }
        );
      }

      doc.save(`markwise-certificate-${slugify(item.title)}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
      setExportError('Unable to generate PDF certificate. Please try Print or JSON export.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto print:static print:bg-white print:p-0">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-2xl overflow-hidden print:max-h-none print:shadow-none print:border-0 print:rounded-none"
        >
          {/* Action Header (hidden when printing) */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[var(--border)] bg-[var(--background)]/80 print:hidden">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Compliance Sign-Off Certificate
                </h3>
                <p className="text-[11px] font-mono text-[var(--text-muted)]">{certId}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExportingPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                {isExportingPdf ? 'Building PDF...' : 'Download PDF'}
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                disabled={isExportingJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-[var(--text)] text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <FileJson className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F]" />
                {isExportingJson ? 'Exporting...' : 'JSON Audit'}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-[var(--text)] text-xs font-semibold transition-colors"
                title="Print certificate"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--card)] transition-colors"
                aria-label="Close certificate preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {exportError && (
            <div className="mx-6 mt-3 px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 print:hidden">
              {exportError}
            </div>
          )}

          {/* Printable Certificate Body */}
          <div
            id="markwise-certificate-sheet"
            className="overflow-y-auto p-6 sm:p-8 space-y-6 bg-[#FFFFFF] dark:bg-[#07130E] text-[#1F2D27] dark:text-[#ECF4EF] print:overflow-visible print:bg-white print:text-black"
          >
            {/* Official Crest Banner */}
            <div className="rounded-2xl bg-[#143C2B] dark:bg-[#0E1F18] text-[#FFFFFF] dark:text-[#ECF4EF] p-6 border-b-4 border-[#2E7D5B] dark:border dark:border-[#1E382D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#A7ECC5]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Markwise Brand Governance Audit Record
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight">{item.title}</h2>
                <p className="text-xs text-emerald-100/85 dark:text-[#94ABA0]">
                  Workspace: <span className="font-semibold text-white">{workspaceName}</span>
                  {' • '}
                  Certificate ID: <span className="font-mono text-white">{certId}</span>
                </p>
              </div>

              <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    isApproved
                      ? 'bg-emerald-500 text-white'
                      : isRejected
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-400 text-[#1c1917]'
                  }`}
                >
                  {isApproved ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : isRejected ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  {verdictLabel}
                </span>

                <div className="text-right">
                  <span className="text-3xl font-extrabold leading-none">
                    {item.complianceScore}%
                  </span>
                  <span className="block text-[10px] uppercase tracking-wider text-[#A7ECC5]">
                    Compliance Score
                  </span>
                </div>
              </div>
            </div>

            {/* Key Verification Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl p-3 bg-[#F5F9F4] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#52665D] dark:text-[#94ABA0]">
                  Reviewer / Signer
                </div>
                <div className="text-xs font-semibold mt-1 truncate" title={signer}>
                  {signer}
                </div>
              </div>
              <div className="rounded-xl p-3 bg-[#F5F9F4] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#52665D] dark:text-[#94ABA0]">
                  Timestamp
                </div>
                <div className="text-xs font-semibold mt-1">{timestamp}</div>
              </div>
              <div className="rounded-xl p-3 bg-[#F5F9F4] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#52665D] dark:text-[#94ABA0]">
                  Policies &amp; Facts
                </div>
                <div className="text-xs font-semibold mt-1">
                  {item.rulesEvaluated ?? 0} Rules • {item.factsEvaluated ?? 0} Facts
                </div>
              </div>
              <div className="rounded-xl p-3 bg-[#F5F9F4] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#52665D] dark:text-[#94ABA0]">
                  Redline Changes
                </div>
                <div className="text-xs font-mono font-semibold mt-1">
                  <span className="text-rose-600 dark:text-rose-400">
                    -{diffStats?.wordsRemoved ?? 0}
                  </span>
                  {' / '}
                  <span className="text-emerald-700 dark:text-emerald-400">
                    +{diffStats?.wordsAdded ?? 0}
                  </span>{' '}
                  words
                </div>
              </div>
            </div>

            {/* SHA-256 Integrity Fingerprint */}
            <div className="rounded-xl p-3.5 bg-[#F5F9F4]/80 dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#58C48F]">
                  <Fingerprint className="w-3.5 h-3.5" />
                  SHA-256 Content &amp; Audit Integrity Fingerprint
                </div>
                <p className="text-[11px] font-mono text-[#52665D] dark:text-[#94ABA0] break-all mt-1">
                  {hash}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyHash}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#CFE4D8] dark:border-[#1E382D] bg-white dark:bg-[#07130E] text-[11px] font-semibold shrink-0 hover:opacity-80 print:hidden"
              >
                {copiedHash ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy Hash
                  </>
                )}
              </button>
            </div>

            {/* Audited Copy Snapshot */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#58C48F]">
                <FileText className="w-3.5 h-3.5" />
                Verified Copy Snapshot
              </div>
              <div className="rounded-xl p-4 bg-white dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] text-sm leading-relaxed whitespace-pre-wrap">
                {item.bodyText}
              </div>
            </div>

            {/* Rule Citation & Resolution Audit Trail */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#58C48F]">
                  <Scale className="w-3.5 h-3.5" />
                  Rule Citations &amp; Issue Resolution Trail
                </div>
                <span className="text-[11px] font-mono text-[#52665D] dark:text-[#94ABA0]">
                  {item.acceptedIssuesCount} Resolved • {item.openIssuesCount} Open
                </span>
              </div>

              {item.issues.length === 0 ? (
                <div className="rounded-xl p-4 bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Zero policy violations detected across active Brand Rules and verified Fact Vault evidence.
                </div>
              ) : (
                <div className="space-y-2">
                  {item.issues.map((iss) => (
                    <div
                      key={iss.id}
                      className="rounded-xl p-3.5 bg-white dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold">
                            {iss.ruleTitle}
                            {iss.ruleVersion ? ` v${iss.ruleVersion}` : ''}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase ${
                              iss.severity === 'HIGH'
                                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                : iss.severity === 'MEDIUM'
                                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                                : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {iss.severity}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                            iss.status === 'ACCEPTED' || iss.status === 'RULE_CREATED'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {iss.status === 'RULE_CREATED'
                            ? 'CODIFIED AS RULE'
                            : iss.status === 'ACCEPTED'
                            ? 'FIX APPLIED'
                            : 'OPEN FLAG'}
                        </span>
                      </div>
                      <p className="text-xs text-[#52665D] dark:text-[#94ABA0]">
                        {iss.explanation}
                      </p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        Compliant Resolution: &ldquo;{iss.suggestedFix}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reviewer Note */}
            {item.reviewerNote && (
              <div className="rounded-xl p-4 bg-[#F5F9F4] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#52665D] dark:text-[#94ABA0] mb-1">
                  Reviewer Sign-Off Note
                </div>
                <p className="text-xs italic leading-relaxed">&ldquo;{item.reviewerNote}&rdquo;</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
