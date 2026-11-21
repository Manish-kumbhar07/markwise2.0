import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { ReviewView, type DraftSummary } from '@/components/dashboard/ReviewView';
import { type ReviewContentResult } from '@/app/actions/review';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

interface ReviewPageProps {
  searchParams?: Promise<{ contentId?: string }> | { contentId?: string };
}

export default async function ReviewPage({ searchParams }: ReviewPageProps) {
  const { workspaceId, workspaceName } = await requireUserWorkspace();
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
          include: { issues: { include: { rule: true }, orderBy: { id: 'asc' } } },
        })
      : prisma.content.findFirst({
          where: { workspaceId },
          include: { issues: { include: { rule: true }, orderBy: { id: 'asc' } } },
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

  return (
    <ReviewView
      initialContent={reviewContent}
      initialDrafts={drafts}
      workspaceName={workspace?.name || workspaceName}
      websiteUrl={workspace?.webhookUrl || ''}
    />
  );
}
