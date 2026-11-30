import crypto from 'node:crypto';
import { prisma } from '@/lib/prisma';

export interface CertificateData {
  contentId: string;
  contentTitle: string;
  contentVersion: number;
  approvedAt: Date;
  approvedBy: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  createdBy: {
    name: string;
    email: string;
  };
  issuesResolved: number;
  issuesRemaining: number;
  ruleVersion: string;
  auditHash: string;
  workspaceName: string;
  auditEventsCount: number;
}

function formatDisplayName(email?: string | null, fallback = 'Workspace Member'): string {
  if (!email) return fallback;
  const local = email.split('@')[0]?.trim();
  return local || email;
}

export async function generateCertificate(
  contentId: string,
  workspaceId?: string
): Promise<CertificateData | null> {
  if (!contentId?.trim()) return null;

  const content = await prisma.content.findFirst({
    where: {
      id: contentId,
      ...(workspaceId ? { workspaceId } : {}),
    },
    include: {
      workspace: { select: { id: true, name: true } },
      createdBy: { select: { id: true, email: true } },
      currentVersion: { select: { versionNo: true } },
      versions: {
        orderBy: { versionNo: 'desc' },
        take: 1,
        select: { versionNo: true },
      },
      issues: {
        select: { status: true, severity: true },
      },
      reviewAssignments: {
        include: {
          decisions: {
            where: { decision: 'APPROVED' },
            orderBy: { decidedAt: 'desc' },
            take: 1,
          },
        },
      },
    },
  });

  if (!content) return null;

  const approvedDecisions = content.reviewAssignments.flatMap((assignment) =>
    assignment.decisions.map((decision) => ({
      assignment,
      decision,
    }))
  );

  approvedDecisions.sort(
    (a, b) => b.decision.decidedAt.getTime() - a.decision.decidedAt.getTime()
  );

  const latestApproval = approvedDecisions[0];
  if (!latestApproval) {
    return null;
  }

  const { assignment, decision } = latestApproval;
  const reviewerId = assignment.reviewerId || 'system';

  const [reviewerUser, reviewerMember, auditEvents, latestRule] = await Promise.all([
    assignment.reviewerId
      ? prisma.user.findUnique({
          where: { id: assignment.reviewerId },
          select: { id: true, email: true },
        })
      : Promise.resolve(null),
    assignment.reviewerId
      ? prisma.workspaceMember.findUnique({
          where: {
            workspaceId_userId: {
              workspaceId: content.workspaceId,
              userId: assignment.reviewerId,
            },
          },
          select: { role: true },
        })
      : Promise.resolve(null),
    prisma.auditEvent.findMany({
      where: {
        entityType: 'CONTENT',
        entityId: content.id,
      },
      orderBy: { createdAt: 'desc' },
      select: { id: true },
    }),
    prisma.rule.findFirst({
      where: { workspaceId: content.workspaceId },
      orderBy: { version: 'desc' },
      select: { version: true },
    }),
  ]);

  const reviewerEmail = reviewerUser?.email || 'reviewer@markwise.app';
  const reviewerRole = reviewerMember?.role || assignment.requiredRole || 'REVIEWER';
  const creatorEmail = content.createdBy?.email || 'creator@markwise.app';

  const issuesResolved = content.issues.filter(
    (iss) => iss.status === 'ACCEPTED' || iss.status === 'RULE_CREATED'
  ).length;
  const issuesRemaining = content.issues.filter((iss) => iss.status === 'OPEN').length;

  const versionNo =
    content.currentVersion?.versionNo ?? content.versions[0]?.versionNo ?? 1;

  const auditHash = crypto
    .createHash('sha256')
    .update(content.id + decision.decidedAt.toISOString() + reviewerId)
    .digest('hex');

  return {
    contentId: content.id,
    contentTitle: content.title || 'Untitled Draft',
    contentVersion: versionNo,
    approvedAt: decision.decidedAt,
    approvedBy: {
      id: reviewerId,
      name: formatDisplayName(reviewerEmail, 'Brand Reviewer'),
      email: reviewerEmail,
      role: reviewerRole,
    },
    createdBy: {
      name: formatDisplayName(creatorEmail, 'Content Creator'),
      email: creatorEmail,
    },
    issuesResolved,
    issuesRemaining,
    ruleVersion: `v${latestRule?.version ?? 1}.0`,
    auditHash,
    workspaceName: content.workspace.name,
    auditEventsCount: auditEvents.length,
  };
}
