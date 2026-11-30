import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { getCurrentUserRole } from '@/lib/auth-utils';
import { canApproveContent } from '@/lib/roles';
import { ReviewView, type DraftSummary } from '@/components/dashboard/ReviewView';
import { type ReviewContentResult } from '@/app/actions/review';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

interface ReviewPageProps {
  searchParams?: Promise<{ contentId?: string }> | { contentId?: string };
}

function parseApprovedInfo(
  logs: Array<{ status: string; response: string; createdAt: Date }>
): { approvedBy: string | null; approvedAt: string | null } {
  const approvedLog = logs.find((log) => log.status === 'APPROVED');
  if (!approvedLog) return { approvedBy: null, approvedAt: null };
  try {
    const parsed = JSON.parse(approvedLog.response) as {
      signedOffBy?: string;
      signedOffAt?: string;
    };
    const rawName = parsed.signedOffBy || null;
    const displayName = rawName ? rawName.split('@')[0] || rawName : null;
    const rawDate = parsed.signedOffAt || approvedLog.createdAt.toISOString();
    return {
      approvedBy: displayName,
      approvedAt: new Date(rawDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
  } catch {
    return { approvedBy: null, approvedAt: null };
  }
}

export default async function ReviewPage({ searchParams }: ReviewPageProps) {
  const [{ workspaceId, workspaceName, userId }, currentRole] = await Promise.all([
    requireUserWorkspace(),
    getCurrentUserRole(),
  ]);
  const resolvedParams = searchParams ? await Promise.resolve(searchParams) : {};
  const requestedId = resolvedParams?.contentId;

  const [workspace, allDrafts, content] = await Promise.all([
    prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { name: true, webhookUrl: true },
    }),
    prisma.content.findMany({
      where: { workspaceId },
      select: { id: true, title: true, status: true },
      orderBy: { id: 'desc' },
    }),
    requestedId
      ? prisma.content.findFirst({
          where: { id: requestedId, workspaceId },
          include: {
            issues: { include: { rule: true }, orderBy: { id: 'asc' } },
            publishLogs: { orderBy: { createdAt: 'desc' }, take: 5 },
          },
        })
      : prisma.content.findFirst({
          where: { workspaceId },
          include: {
            issues: { include: { rule: true }, orderBy: { id: 'asc' } },
            publishLogs: { orderBy: { createdAt: 'desc' }, take: 5 },
          },
          orderBy: { id: 'desc' },
        }),
  ]);

  const reviewContent: ReviewContentResult = content
    ? {
        id: content.id,
        title: content.title,
        bodyText: content.bodyText,
        status: content.status,
        issues: content.issues.map((iss) => ({
          id: iss.id,
          contentId: iss.contentId,
          ruleId: iss.ruleId,
          ruleTitle: iss.rule?.title || 'Brand Rule',
          severity: iss.severity,
          why: iss.explanation,
          suggestedFix: iss.suggestedFix,
          status: iss.status,
          aiAssisted: iss.aiAssisted,
        })),
      }
    : {
        id: '',
        title: '',
        bodyText: '',
        status: 'DRAFT',
        issues: [],
      };

  const drafts: DraftSummary[] = allDrafts.map((d) => ({
    id: d.id,
    title: d.title || 'Untitled Draft',
    status: d.status,
  }));

  const isCreator = content ? content.createdById === userId : true;
  const { approvedBy, approvedAt } =
    content?.status === 'APPROVED'
      ? parseApprovedInfo(content.publishLogs)
      : { approvedBy: null, approvedAt: null };

  return (
    <ReviewView
      initialContent={reviewContent}
      initialDrafts={drafts}
      workspaceName={workspace?.name || workspaceName}
      websiteUrl={workspace?.webhookUrl || ''}
      isCreator={isCreator}
      canApprove={canApproveContent(currentRole)}
      approvedBy={approvedBy}
      approvedAt={approvedAt}
    />
  );
}
