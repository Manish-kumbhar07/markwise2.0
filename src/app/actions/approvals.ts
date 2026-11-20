'use server';

import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import {
  buildRedlineTexts,
  extractFlaggedPhraseFromExplanation,
  replaceCaseInsensitiveOnce,
} from '@/lib/redline';

export interface ApprovalIssueItem {
  id: string;
  severity: string;
  status: string;
  explanation: string;
  suggestedFix: string;
  flaggedPhrase?: string;
  ruleId: string | null;
  ruleTitle: string;
  ruleVersion: number | null;
  ruleType: string | null;
}

export interface ApprovalContentItem {
  id: string;
  title: string;
  bodyText: string;
  originalText: string;
  proposedText: string;
  appliedDiffAvailable: boolean;
  proposedDiffAvailable: boolean;
  status: string;
  creator: string;
  department: string;
  issuesCount: number;
  openIssuesCount: number;
  acceptedIssuesCount: number;
  complianceScore: number;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  issues: ApprovalIssueItem[];
  signedOffBy?: string;
  signedOffAt?: string;
  reviewerNote?: string;
  certificateId?: string;
  integrityHash?: string;
  rulesEvaluated?: number;
  factsEvaluated?: number;
}

export interface ApprovalWorkspaceData {
  pendingQueue: ApprovalContentItem[];
  historyItems: ApprovalContentItem[];
  workspaceName: string;
  reviewerEmail: string;
  activeRulesCount: number;
  activeFactsCount: number;
}

interface ParsedSnapshotPayload {
  originalBodyText?: string;
  scannedAt?: string;
  rulesEvaluated?: number;
  factsEvaluated?: number;
}

interface ParsedSignOffPayload {
  certificateId?: string;
  integrityHash?: string;
  signedOffBy?: string;
  signedOffAt?: string;
  reviewerNote?: string;
  verdict?: string;
  complianceScore?: number;
  rulesEvaluated?: number;
  factsEvaluated?: number;
}

function safeParseJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function computeComplianceScore(
  issues: Array<{ severity: string; status: string }>
): number {
  let penalty = 0;
  for (const issue of issues) {
    if (issue.status === 'ACCEPTED' || issue.status === 'RULE_CREATED') continue;
    const sev = issue.severity.toUpperCase();
    if (sev === 'HIGH') penalty += 30;
    else if (sev === 'MEDIUM') penalty += 15;
    else penalty += 5;
  }
  return Math.max(0, Math.min(100, 100 - penalty));
}

function computeIntegrityHash(payload: {
  workspaceId: string;
  contentId: string;
  title: string;
  bodyText: string;
  status: string;
  signerEmail: string;
  timestamp: string;
  issues: Array<{ id: string; severity: string; status: string; ruleId: string | null }>;
}): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex');
}

function generateCertificateId(contentId: string, timestampIso: string): string {
  const year = timestampIso.slice(0, 4) || String(new Date().getFullYear());
  const shortHash = crypto
    .createHash('sha256')
    .update(`${contentId}:${timestampIso}`)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
  return `MW-CERT-${year}-${shortHash}`;
}

function mapContentRecord(
  c: {
    id: string;
    workspaceId: string;
    title: string;
    bodyText: string;
    status: string;
    issues: Array<{
      id: string;
      severity: string;
      status: string;
      explanation: string;
      suggestedFix: string;
      ruleId: string | null;
      rule: {
        title: string;
        version: number;
        type: string;
      } | null;
    }>;
    publishLogs: Array<{
      id: string;
      status: string;
      response: string;
      createdAt: Date;
    }>;
  },
  userEmail: string,
  workspaceName: string,
  defaultRulesCount: number,
  defaultFactsCount: number
): ApprovalContentItem {
  // Find earliest REVIEW_SNAPSHOT for true original pre-fix text
  const snapshotLogs = c.publishLogs.filter((l) => l.status === 'REVIEW_SNAPSHOT');
  const earliestSnapshot = snapshotLogs.length
    ? safeParseJson<ParsedSnapshotPayload>(snapshotLogs[snapshotLogs.length - 1].response)
    : null;
  const latestSnapshot = snapshotLogs.length
    ? safeParseJson<ParsedSnapshotPayload>(snapshotLogs[0].response)
    : null;

  // Latest sign-off or revision log
  const decisionLog = c.publishLogs.find(
    (l) => l.status === 'SIGNED_OFF' || l.status === 'REVISIONS_REQUESTED'
  );
  const signOffPayload = decisionLog
    ? safeParseJson<ParsedSignOffPayload>(decisionLog.response)
    : null;

  const redline = buildRedlineTexts(
    c.bodyText,
    earliestSnapshot?.originalBodyText,
    c.issues.map((i) => ({
      explanation: i.explanation,
      suggestedFix: i.suggestedFix,
      status: i.status,
    }))
  );

  const openIssues = c.issues.filter(
    (i) => i.status !== 'ACCEPTED' && i.status !== 'RULE_CREATED'
  );
  const acceptedIssues = c.issues.filter(
    (i) => i.status === 'ACCEPTED' || i.status === 'RULE_CREATED'
  );
  const hasHighOpen = openIssues.some((i) => i.severity === 'HIGH');
  const hasMediumOpen = openIssues.some((i) => i.severity === 'MEDIUM');
  const complianceScore = computeComplianceScore(c.issues);

  const previewTimestamp =
    signOffPayload?.signedOffAt ||
    decisionLog?.createdAt.toISOString() ||
    latestSnapshot?.scannedAt ||
    new Date().toISOString();

  const integrityHash =
    signOffPayload?.integrityHash ||
    computeIntegrityHash({
      workspaceId: c.workspaceId,
      contentId: c.id,
      title: c.title,
      bodyText: c.bodyText,
      status: c.status,
      signerEmail: signOffPayload?.signedOffBy || userEmail,
      timestamp: previewTimestamp,
      issues: c.issues.map((i) => ({
        id: i.id,
        severity: i.severity,
        status: i.status,
        ruleId: i.ruleId,
      })),
    });

  return {
    id: c.id,
    title: c.title,
    bodyText: c.bodyText,
    originalText: redline.originalText,
    proposedText: redline.proposedText,
    appliedDiffAvailable: redline.appliedDiffAvailable,
    proposedDiffAvailable: redline.proposedDiffAvailable,
    status: c.status,
    creator: userEmail.split('@')[0],
    department: workspaceName,
    issuesCount: c.issues.length,
    openIssuesCount: openIssues.length,
    acceptedIssuesCount: acceptedIssues.length,
    complianceScore,
    riskLevel: hasHighOpen ? 'HIGH' : hasMediumOpen ? 'MEDIUM' : 'LOW',
    issues: c.issues.map((iss) => ({
      id: iss.id,
      severity: iss.severity,
      status: iss.status,
      explanation: iss.explanation,
      suggestedFix: iss.suggestedFix,
      flaggedPhrase: extractFlaggedPhraseFromExplanation(iss.explanation),
      ruleId: iss.ruleId,
      ruleTitle: iss.rule?.title || 'Standard Brand Policy',
      ruleVersion: iss.rule?.version ?? null,
      ruleType: iss.rule?.type ?? null,
    })),
    signedOffBy: signOffPayload?.signedOffBy,
    signedOffAt: signOffPayload?.signedOffAt || decisionLog?.createdAt.toISOString(),
    reviewerNote: signOffPayload?.reviewerNote,
    certificateId:
      signOffPayload?.certificateId || generateCertificateId(c.id, previewTimestamp),
    integrityHash,
    rulesEvaluated:
      signOffPayload?.rulesEvaluated ?? latestSnapshot?.rulesEvaluated ?? defaultRulesCount,
    factsEvaluated:
      signOffPayload?.factsEvaluated ?? latestSnapshot?.factsEvaluated ?? defaultFactsCount,
  };
}

export async function getApprovalWorkspaceData(): Promise<ApprovalWorkspaceData> {
  const { workspaceId, userEmail, workspaceName } = await requireUserWorkspace();

  const [contents, activeRulesCount, activeFactsCount] = await Promise.all([
    prisma.content.findMany({
      where: {
        workspaceId,
        status: { in: ['IN_REVIEW', 'APPROVED', 'REJECTED'] },
      },
      include: {
        issues: {
          include: {
            rule: {
              select: { title: true, version: true, type: true },
            },
          },
          orderBy: { id: 'asc' },
        },
        publishLogs: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: {
        id: 'desc',
      },
    }),
    prisma.rule.count({ where: { workspaceId } }),
    prisma.fact.count({ where: { workspaceId, status: 'ACTIVE' } }),
  ]);

  const mapped = contents.map((c) =>
    mapContentRecord(c, userEmail, workspaceName, activeRulesCount, activeFactsCount)
  );

  return {
    pendingQueue: mapped.filter((m) => m.status === 'IN_REVIEW'),
    historyItems: mapped.filter((m) => m.status === 'APPROVED' || m.status === 'REJECTED'),
    workspaceName,
    reviewerEmail: userEmail,
    activeRulesCount,
    activeFactsCount,
  };
}

export async function getApprovalQueue(): Promise<ApprovalContentItem[]> {
  const data = await getApprovalWorkspaceData();
  return data.pendingQueue;
}

export async function applyAllOpenFixes(contentId: string): Promise<ApprovalContentItem> {
  const { workspaceId, userEmail, workspaceName } = await requireUserWorkspace();

  const content = await prisma.content.findFirst({
    where: { id: contentId, workspaceId },
    include: {
      issues: {
        include: {
          rule: { select: { title: true, version: true, type: true } },
        },
        orderBy: { id: 'asc' },
      },
      publishLogs: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!content) {
    throw new Error('Content not found or unauthorized.');
  }

  // Ensure a REVIEW_SNAPSHOT exists before mutating bodyText
  const hasSnapshot = content.publishLogs.some((l) => l.status === 'REVIEW_SNAPSHOT');
  if (!hasSnapshot) {
    await prisma.publishLog.create({
      data: {
        contentId,
        status: 'REVIEW_SNAPSHOT',
        response: JSON.stringify({
          originalBodyText: content.bodyText,
          scannedAt: new Date().toISOString(),
        }),
      },
    });
  }

  let updatedText = content.bodyText;
  const openIssueIds: string[] = [];

  for (const iss of content.issues) {
    if (iss.status !== 'OPEN') continue;
    openIssueIds.push(iss.id);
    const phrase = extractFlaggedPhraseFromExplanation(iss.explanation);
    if (phrase && iss.suggestedFix) {
      const res = replaceCaseInsensitiveOnce(updatedText, phrase, iss.suggestedFix);
      if (res.replaced) {
        updatedText = res.text;
      }
    }
  }

  await prisma.$transaction([
    prisma.content.update({
      where: { id: contentId },
      data: { bodyText: updatedText },
    }),
    ...(openIssueIds.length
      ? [
          prisma.issue.updateMany({
            where: { id: { in: openIssueIds }, contentId },
            data: { status: 'ACCEPTED' },
          }),
        ]
      : []),
  ]);

  const [refreshed, activeRulesCount, activeFactsCount] = await Promise.all([
    prisma.content.findFirstOrThrow({
      where: { id: contentId, workspaceId },
      include: {
        issues: {
          include: { rule: { select: { title: true, version: true, type: true } } },
          orderBy: { id: 'asc' },
        },
        publishLogs: { orderBy: { createdAt: 'desc' } },
      },
    }),
    prisma.rule.count({ where: { workspaceId } }),
    prisma.fact.count({ where: { workspaceId, status: 'ACTIVE' } }),
  ]);

  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/approvals');
  revalidatePath('/dashboard/review');

  return mapContentRecord(
    refreshed,
    userEmail,
    workspaceName,
    activeRulesCount,
    activeFactsCount
  );
}

export async function updateContentStatus(
  contentId: string,
  status: 'APPROVED' | 'REJECTED' | 'IN_REVIEW',
  reviewerNote?: string
): Promise<ApprovalContentItem> {
  const { workspaceId, userEmail, workspaceName } = await requireUserWorkspace();

  const content = await prisma.content.findFirst({
    where: { id: contentId, workspaceId },
    include: {
      issues: {
        include: { rule: { select: { title: true, version: true, type: true } } },
        orderBy: { id: 'asc' },
      },
      publishLogs: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!content) {
    throw new Error('Content not found or unauthorized.');
  }

  const [activeRulesCount, activeFactsCount] = await Promise.all([
    prisma.rule.count({ where: { workspaceId } }),
    prisma.fact.count({ where: { workspaceId, status: 'ACTIVE' } }),
  ]);

  const nowIso = new Date().toISOString();
  const cleanNote = (reviewerNote || '').trim().slice(0, 600);
  const certificateId = generateCertificateId(content.id, nowIso);
  const complianceScore = computeComplianceScore(content.issues);
  const integrityHash = computeIntegrityHash({
    workspaceId,
    contentId: content.id,
    title: content.title,
    bodyText: content.bodyText,
    status,
    signerEmail: userEmail,
    timestamp: nowIso,
    issues: content.issues.map((i) => ({
      id: i.id,
      severity: i.severity,
      status: i.status,
      ruleId: i.ruleId,
    })),
  });

  await prisma.content.update({
    where: { id: contentId },
    data: { status },
  });

  if (status === 'APPROVED' || status === 'REJECTED') {
    await prisma.publishLog.create({
      data: {
        contentId,
        status: status === 'APPROVED' ? 'SIGNED_OFF' : 'REVISIONS_REQUESTED',
        response: JSON.stringify({
          certificateId,
          integrityHash,
          signedOffBy: userEmail,
          signedOffAt: nowIso,
          reviewerNote: cleanNote || undefined,
          verdict: status,
          complianceScore,
          rulesEvaluated: activeRulesCount,
          factsEvaluated: activeFactsCount,
        }),
      },
    });
  }

  const refreshed = await prisma.content.findFirstOrThrow({
    where: { id: contentId, workspaceId },
    include: {
      issues: {
        include: { rule: { select: { title: true, version: true, type: true } } },
        orderBy: { id: 'asc' },
      },
      publishLogs: { orderBy: { createdAt: 'desc' } },
    },
  });

  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/approvals');
  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard/insights');

  return mapContentRecord(
    refreshed,
    userEmail,
    workspaceName,
    activeRulesCount,
    activeFactsCount
  );
}

export async function approveContent(
  contentId: string,
  reviewerNote?: string
): Promise<ApprovalContentItem> {
  return updateContentStatus(contentId, 'APPROVED', reviewerNote);
}

export async function rejectContent(
  contentId: string,
  reviewerNote?: string
): Promise<ApprovalContentItem> {
  return updateContentStatus(contentId, 'REJECTED', reviewerNote);
}
