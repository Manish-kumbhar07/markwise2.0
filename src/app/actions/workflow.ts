'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { requireUserWorkspace } from '@/lib/workspace';
import { canApproveContent, normalizeWorkspaceRole } from '@/lib/roles';

export type WorkflowDecision = 'APPROVED' | 'REJECTED';

export interface SubmitForReviewResult {
  ok: true;
  contentId: string;
  status: 'SUBMITTED_FOR_REVIEW';
  versionId: string;
}

export interface ApproveContentResult {
  ok: true;
  contentId: string;
  status: 'APPROVED' | 'CHANGES_REQUESTED';
  decision: WorkflowDecision;
}

/**
 * Submits a creator-owned draft (or changes-requested draft) for brand review.
 * Snapshots a ContentVersion, creates a PENDING ReviewAssignment, and logs an AuditEvent.
 */
export async function submitForReview(
  contentId: string
): Promise<SubmitForReviewResult> {
  if (!contentId?.trim()) {
    throw new Error('Content ID is required.');
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user?.id) {
    throw new Error('Authentication required.');
  }

  const { workspaceId, userEmail } = await requireUserWorkspace();

  const content = await prisma.content.findFirst({
    where: { id: contentId, workspaceId },
    include: {
      versions: {
        orderBy: { versionNo: 'desc' },
        take: 1,
      },
      issues: {
        select: { status: true, severity: true },
      },
    },
  });

  if (!content) {
    throw new Error('Content not found or unauthorized.');
  }

  if (content.createdById !== user.id) {
    throw new Error('Only the content creator can submit this draft for review.');
  }

  if (content.status !== 'DRAFT' && content.status !== 'CHANGES_REQUESTED') {
    throw new Error(
      `Content in status "${content.status}" cannot be submitted for review.`
    );
  }

  const brandReviewer = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      role: 'BRAND_REVIEWER',
      userId: { not: null },
    },
    select: { userId: true },
  });

  const latestVersion = content.versions[0];
  let versionId = latestVersion?.id ?? '';

  await prisma.$transaction(async (tx) => {
    if (!latestVersion || latestVersion.bodyText !== content.bodyText) {
      const nextVersionNo = (latestVersion?.versionNo ?? 0) + 1;
      const createdVersion = await tx.contentVersion.create({
        data: {
          contentId,
          versionNo: nextVersionNo,
          bodyText: content.bodyText,
          createdById: user.id,
        },
        select: { id: true },
      });
      versionId = createdVersion.id;
    }

    await tx.content.update({
      where: { id: contentId },
      data: {
        status: 'SUBMITTED_FOR_REVIEW',
        currentVersionId: versionId,
      },
    });

    await tx.reviewAssignment.create({
      data: {
        contentId,
        reviewerId: brandReviewer?.userId ?? null,
        requiredRole: 'BRAND_REVIEWER',
        sequence: 1,
        status: 'PENDING',
      },
    });

    await tx.publishLog.create({
      data: {
        contentId,
        status: 'SUBMITTED_FOR_REVIEW',
        response: JSON.stringify({
          submittedBy: user.email || userEmail,
          submittedAt: new Date().toISOString(),
          versionId,
        }),
      },
    });

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        entityType: 'CONTENT',
        entityId: contentId,
        action: 'SUBMITTED_FOR_REVIEW',
        metadata: {
          requiredRole: 'BRAND_REVIEWER',
          reviewerId: brandReviewer?.userId ?? null,
          versionId,
        },
      },
    });
  });

  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard/queue');
  revalidatePath('/dashboard/approvals');
  revalidatePath('/dashboard', 'layout');

  return {
    ok: true,
    contentId,
    status: 'SUBMITTED_FOR_REVIEW',
    versionId,
  };
}

/**
 * Records a formal reviewer decision (APPROVED or REJECTED -> CHANGES_REQUESTED).
 * Enforces no self-approval, role permissions, and zero unresolved HIGH blockers on approval.
 */
export async function approveContent(
  contentId: string,
  decision: WorkflowDecision,
  note?: string
): Promise<ApproveContentResult> {
  if (!contentId?.trim()) {
    throw new Error('Content ID is required.');
  }

  if (decision !== 'APPROVED' && decision !== 'REJECTED') {
    throw new Error('Decision must be APPROVED or REJECTED.');
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user?.id) {
    throw new Error('Authentication required.');
  }

  const { workspaceId, userEmail } = await requireUserWorkspace();

  const [member, content] = await Promise.all([
    prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: { workspaceId, userId: user.id },
      },
      select: { role: true },
    }),
    prisma.content.findFirst({
      where: { id: contentId, workspaceId },
      include: {
        issues: { select: { status: true, severity: true } },
        reviewAssignments: {
          where: { status: 'PENDING' },
          orderBy: { sequence: 'asc' },
        },
      },
    }),
  ]);

  if (!content) {
    throw new Error('Content not found or unauthorized.');
  }

  if (content.createdById === user.id) {
    throw new Error('Content creators cannot approve their own submissions.');
  }

  const memberRole = member ? normalizeWorkspaceRole(member.role) : null;
  if (!memberRole || !canApproveContent(memberRole)) {
    throw new Error(
      'Only OWNER, BRAND_REVIEWER, or LEGAL_REVIEWER members can approve or reject content.'
    );
  }

  const unresolvedBlockers = content.issues.filter(
    (issue) => issue.status === 'OPEN' && issue.severity === 'HIGH'
  ).length;

  if (decision === 'APPROVED' && unresolvedBlockers > 0) {
    throw new Error(
      `Cannot approve content with ${unresolvedBlockers} unresolved HIGH severity blocker(s).`
    );
  }

  const nextStatus: 'APPROVED' | 'CHANGES_REQUESTED' =
    decision === 'APPROVED' ? 'APPROVED' : 'CHANGES_REQUESTED';
  const trimmedNote = note?.trim() || null;
  const reviewerEmail = user.email || userEmail;
  const timestamp = new Date().toISOString();

  await prisma.$transaction(async (tx) => {
    await tx.content.update({
      where: { id: contentId },
      data: { status: nextStatus },
    });

    const pendingAssignment = content.reviewAssignments[0];
    if (pendingAssignment) {
      await tx.reviewAssignment.update({
        where: { id: pendingAssignment.id },
        data: { status: 'COMPLETED', reviewerId: user.id },
      });

      await tx.approvalDecision.create({
        data: {
          assignmentId: pendingAssignment.id,
          decision,
          note: trimmedNote,
        },
      });
    } else {
      await tx.reviewAssignment.create({
        data: {
          contentId,
          reviewerId: user.id,
          requiredRole: memberRole,
          sequence: 1,
          status: 'COMPLETED',
          decisions: {
            create: {
              decision,
              note: trimmedNote,
            },
          },
        },
      });
    }

    await tx.publishLog.create({
      data: {
        contentId,
        status: nextStatus,
        response: JSON.stringify({
          signedOffBy: reviewerEmail,
          signedOffAt: timestamp,
          reviewerNote: trimmedNote || '',
          verdict: nextStatus,
        }),
      },
    });

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        entityType: 'CONTENT',
        entityId: contentId,
        action: decision === 'APPROVED' ? 'APPROVED' : 'CHANGES_REQUESTED',
        metadata: {
          decision,
          role: memberRole,
          note: trimmedNote,
          unresolvedBlockers,
        },
      },
    });
  });

  revalidatePath('/dashboard/approvals');
  revalidatePath('/dashboard/queue');
  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard', 'layout');

  return {
    ok: true,
    contentId,
    status: nextStatus,
    decision,
  };
}
