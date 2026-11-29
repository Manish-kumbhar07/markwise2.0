import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { getCurrentUserRole } from '@/lib/auth-utils';
import { MyDraftsSection, type CreatorDraftItem } from '@/components/dashboard/MyDraftsSection';
import {
  OverviewView,
  type OverviewData,
  type ActiveTask,
  type ActivityItem,
} from '@/components/dashboard/OverviewView';
import type { HealthDataPoint } from '@/components/dashboard/BrandHealthChart';
import { analyzeEvidenceFreshness } from '@/lib/evidence-freshness';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  let workspaceId = '';
  let workspaceName = 'My Workspace';
  let userEmail = '';
  let userId = '';
  let userRole = 'VIEWER';

  try {
    const [context, resolvedRole] = await Promise.all([
      requireUserWorkspace(),
      getCurrentUserRole(),
    ]);
    workspaceId = context.workspaceId;
    workspaceName = context.workspaceName;
    userEmail = context.userEmail;
    userId = context.userId;
    userRole = resolvedRole;
  } catch (authError: unknown) {
    if (
      typeof authError === 'object' &&
      authError !== null &&
      'digest' in authError &&
      typeof (authError as { digest?: unknown }).digest === 'string' &&
      (authError as { digest: string }).digest.startsWith('NEXT_REDIRECT')
    ) {
      throw authError;
    }
    console.error('[Dashboard Auth Error]: Failed to resolve user workspace', authError);
  }

  let rules: Array<{ id: string; title: string; definition: string; createdAt: Date }> = [];
  let facts: Array<{
    id: string;
    claim: string;
    evidenceSource: string;
    expiryDate: Date;
    status: string;
  }> = [];
  let contents: Array<{
    id: string;
    title: string;
    bodyText: string;
    status: string;
    issues: Array<{ id: string; severity: string; status: string }>;
  }> = [];
  let totalOpenIssues = 0;
  let hasWebsiteUrl = false;
  let approvedContentsCount = 0;
  let creatorDrafts: CreatorDraftItem[] = [];

  if (workspaceId) {
    try {
      const [dbWorkspace, dbRules, dbFacts, dbContents, dbOpenIssues, dbApprovedCount, dbCreatorDrafts] =
        await Promise.all([
          prisma.workspace.findUnique({
            where: { id: workspaceId },
            select: { webhookUrl: true },
          }),
          prisma.rule.findMany({
            where: { workspaceId },
            orderBy: { createdAt: 'desc' },
          }),
          prisma.fact.findMany({
            where: { workspaceId },
            orderBy: { id: 'desc' },
          }),
          prisma.content.findMany({
            where: { workspaceId },
            include: { issues: true },
            orderBy: { id: 'desc' },
            take: 10,
          }),
          prisma.issue.count({
            where: {
              content: { workspaceId },
              status: 'OPEN',
            },
          }),
          prisma.content.count({
            where: {
              workspaceId,
              status: 'APPROVED',
            },
          }),
          userRole === 'CONTENT_CREATOR' && userId
            ? prisma.content.findMany({
                where: { workspaceId, createdById: userId },
                select: { id: true, title: true, status: true },
                orderBy: { id: 'desc' },
              })
            : Promise.resolve([]),
        ]);

      hasWebsiteUrl = Boolean(dbWorkspace?.webhookUrl?.trim());
      rules = dbRules;
      facts = dbFacts;
      contents = dbContents;
      totalOpenIssues = dbOpenIssues;
      approvedContentsCount = dbApprovedCount;
      creatorDrafts = dbCreatorDrafts.map((d) => ({
        id: d.id,
        title: d.title || 'Untitled Draft',
        status: d.status,
      }));
      totalOpenIssues = dbOpenIssues;
      approvedContentsCount = dbApprovedCount;
    } catch (dbError) {
      console.error('[Dashboard Database Query Failure]:', dbError);
    }
  }

  const pendingApprovals = contents.filter((c) => c.status === 'IN_REVIEW');

  const brandHealthScore =
    contents.length === 0
      ? null
      : Math.max(
          0,
          Math.min(100, Math.round(100 - (totalOpenIssues / Math.max(1, contents.length)) * 15))
        );

  const actorName = userEmail ? userEmail.split('@')[0] : 'Workspace Member';

  const activeTasks: ActiveTask[] = contents.slice(0, 5).map((c) => {
    const openIssues = c.issues.filter((i) => i.status === 'OPEN');
    const hasHighIssue = openIssues.some((i) => i.severity === 'HIGH');
    const hasMediumIssue = openIssues.some((i) => i.severity === 'MEDIUM');
    const status: 'NEEDS_REVIEW' | 'FLAGGED' | 'COMPLIANT' =
      openIssues.length === 0 ? 'COMPLIANT' : hasHighIssue ? 'FLAGGED' : 'NEEDS_REVIEW';

    const priority: 'HIGH' | 'MEDIUM' | 'LOW' = hasHighIssue
      ? 'HIGH'
      : hasMediumIssue
      ? 'MEDIUM'
      : 'LOW';

    return {
      id: c.id,
      title: c.title || 'Untitled Draft',
      channel: workspaceName,
      issuesCount: openIssues.length,
      status,
      priority,
      author: actorName,
      time: c.status.replace(/_/g, ' '),
    };
  });

  const recentActivities: ActivityItem[] = [
    ...rules.slice(0, 3).map((r) => ({
      id: `rule-${r.id}`,
      title: `Rule Enforced: ${r.title}`,
      description: r.definition,
      actor: actorName,
      time: new Date(r.createdAt).toLocaleDateString(),
      type: 'RULE_UPDATED' as const,
    })),
    ...facts.slice(0, 2).map((f) => ({
      id: `fact-${f.id}`,
      title: `Fact Anchored: ${f.claim}`,
      description: f.evidenceSource,
      actor: actorName,
      time: 'Fact Vault',
      type: 'CLAIM_ANCHORED' as const,
    })),
    ...contents.slice(0, 3).map((c) => ({
      id: `content-${c.id}`,
      title: `Draft: ${c.title || 'Untitled Draft'}`,
      description: `${c.status.replace(/_/g, ' ')} with ${c.issues.length} flagged issue${c.issues.length === 1 ? '' : 's'}.`,
      actor: actorName,
      time: c.status.replace(/_/g, ' '),
      type: (c.status === 'APPROVED' ? 'DIFF_APPROVED' : 'SCAN_PASSED') as ActivityItem['type'],
    })),
  ];

  // Real per-draft compliance breakdown directly from database records (no fabricated Mon-Sun numbers)
  const complianceChartData: HealthDataPoint[] = contents
    .slice(0, 7)
    .reverse()
    .map((c) => {
      const openFlags = c.issues.filter((i) => i.status === 'OPEN').length;
      const resolvedFixes = c.issues.filter(
        (i) => i.status === 'ACCEPTED' || i.status === 'RULE_CREATED'
      ).length;
      const cleanScore = openFlags === 0 ? 1 : 0;
      const shortLabel =
        (c.title || 'Untitled').length > 16
          ? `${(c.title || 'Untitled').slice(0, 14)}…`
          : c.title || 'Untitled';
      return {
        day: shortLabel,
        verified: cleanScore,
        flagged: openFlags,
        resolved: resolvedFixes,
      };
    });

  const freshnessSummary = analyzeEvidenceFreshness(facts, contents);

  const overviewData: OverviewData = {
    workspaceName,
    hasWorkspace: Boolean(workspaceId),
    hasWebsiteUrl,
    brandHealthScore,
    rulesCount: rules.length,
    factsCount: facts.length,
    expiredFactsCount: freshnessSummary.expiredCount,
    expiringFactsCount: freshnessSummary.expiringSoonCount,
    driftedDraftsCount: freshnessSummary.driftedDraftsCount,
    contentsCount: contents.length,
    approvedContentsCount,
    pendingApprovalsCount: pendingApprovals.length,
    activeTasks,
    recentActivities,
    weeklyHealthData: complianceChartData,
  };

  return (
    <>
      {userRole === 'CONTENT_CREATOR' && <MyDraftsSection drafts={creatorDrafts} />}
      <OverviewView data={overviewData} />
    </>
  );
}
