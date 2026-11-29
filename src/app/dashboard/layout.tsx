import React from 'react';
import { prisma } from '@/lib/prisma';
import { getOrSetWorkspaceCache, requireUserWorkspace } from '@/lib/workspace';
import { getCurrentUserRole } from '@/lib/auth-utils';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { MobileNav } from '@/components/dashboard/MobileNav';
import {
  Header,
  type HeaderNotification,
  type HeaderSearchItem,
  type HeaderUserInfo,
  type HeaderWorkspaceInfo,
  type HeaderWorkspaceSummary,
} from '@/components/dashboard/Header';
import { PageTransition } from '@/components/dashboard/PageTransition';

export const dynamic = 'force-dynamic';

function deriveInitials(email: string, workspaceName: string): string {
  const local = (email.split('@')[0] || workspaceName || 'MW').replace(/[^a-zA-Z0-9._-\s]/g, '');
  const parts = local.split(/[._-\s]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return local.slice(0, 2).toUpperCase() || 'MW';
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user: HeaderUserInfo = {
    email: '',
    displayName: 'Account',
    initials: 'MW',
    role: 'OWNER',
  };
  let workspace: HeaderWorkspaceInfo = {
    id: '',
    name: 'My Workspace',
    websiteUrl: '',
    rulesCount: 0,
    factsCount: 0,
    pendingApprovalsCount: 0,
    openIssuesCount: 0,
  };
  let workspaces: HeaderWorkspaceSummary[] = [];
  let notifications: HeaderNotification[] = [];
  let searchItems: HeaderSearchItem[] = [];

  try {
    const [context, resolvedRole] = await Promise.all([
      requireUserWorkspace(),
      getCurrentUserRole(),
    ]);
    const displayName = context.userEmail.split('@')[0] || 'Account';
    user = {
      email: context.userEmail,
      displayName,
      initials: deriveInitials(context.userEmail, context.workspaceName),
      role: resolvedRole,
    };

    const [currentWs, userWorkspaces, rules, facts, contents] = await getOrSetWorkspaceCache(
      `${context.userId}:${context.workspaceId}:header`,
      10_000,
      () =>
        Promise.all([
          prisma.workspace.findUnique({
            where: { id: context.workspaceId },
            select: { id: true, name: true, webhookUrl: true },
          }),
          prisma.workspace.findMany({
            where: {
              OR: [
                { users: { some: { id: context.userId } } },
                { id: context.workspaceId },
              ],
            },
            select: { id: true, name: true },
            orderBy: { name: 'asc' },
          }),
          prisma.rule.findMany({
            where: { workspaceId: context.workspaceId },
            select: { id: true, title: true, severity: true, type: true },
            orderBy: { createdAt: 'desc' },
            take: 20,
          }),
          prisma.fact.findMany({
            where: { workspaceId: context.workspaceId },
            select: { id: true, claim: true, evidenceSource: true, expiryDate: true, status: true },
            orderBy: { id: 'desc' },
            take: 20,
          }),
          prisma.content.findMany({
            where: { workspaceId: context.workspaceId },
            select: {
              id: true,
              title: true,
              status: true,
              issues: {
                select: { id: true, severity: true, status: true, explanation: true },
              },
            },
            orderBy: { id: 'desc' },
            take: 20,
          }),
        ])
    );

    const openIssues = contents.flatMap((c) =>
      c.issues
        .filter((iss) => iss.status === 'OPEN')
        .map((iss) => ({
          ...iss,
          contentTitle: c.title || 'Untitled Draft',
        }))
    );

    const pendingApprovals = contents.filter(
      (c) => c.status === 'IN_REVIEW' || c.status === 'SUBMITTED_FOR_APPROVAL'
    );

    workspace = {
      id: context.workspaceId,
      name: currentWs?.name || context.workspaceName,
      websiteUrl: currentWs?.webhookUrl || '',
      rulesCount: rules.length,
      factsCount: facts.length,
      pendingApprovalsCount: pendingApprovals.length,
      openIssuesCount: openIssues.length,
    };

    workspaces = userWorkspaces.map((ws) => ({
      id: ws.id,
      name: ws.name,
      isCurrent: ws.id === context.workspaceId,
    }));

    const now = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    const expiringFacts = facts.filter((f) => {
      const exp = new Date(f.expiryDate).getTime();
      return f.status === 'EXPIRED' || (!Number.isNaN(exp) && exp - now <= thirtyDaysMs);
    });

    notifications = [
      ...openIssues.slice(0, 5).map((iss) => ({
        id: `issue-${iss.id}`,
        title: `${iss.severity} Risk Flag in "${iss.contentTitle}"`,
        description: iss.explanation,
        href: '/dashboard/review',
        category: 'ISSUE' as const,
        severity: iss.severity,
      })),
      ...pendingApprovals.slice(0, 5).map((c) => ({
        id: `approval-${c.id}`,
        title: `Pending Approval: ${c.title || 'Untitled Draft'}`,
        description: `${c.issues.length} compliance flag${c.issues.length === 1 ? '' : 's'} attached.`,
        href: '/dashboard/approvals',
        category: 'APPROVAL' as const,
        severity: c.issues.some((i) => i.severity === 'HIGH') ? 'HIGH' : 'MEDIUM',
      })),
      ...expiringFacts.slice(0, 3).map((f) => ({
        id: `fact-${f.id}`,
        title:
          f.status === 'EXPIRED'
            ? 'Expired Fact Anchor'
            : 'Fact Anchor Expiring Soon',
        description: f.claim,
        href: '/dashboard/facts',
        category: 'FACT' as const,
        severity: f.status === 'EXPIRED' ? 'HIGH' : 'LOW',
      })),
    ];

    searchItems = [
      ...rules.map((r) => ({
        id: `rule-${r.id}`,
        title: r.title,
        subtitle: `${r.severity} · ${r.type}`,
        category: 'Rule' as const,
        href: '/dashboard/rules',
      })),
      ...facts.map((f) => ({
        id: `fact-${f.id}`,
        title: f.claim,
        subtitle: f.evidenceSource,
        category: 'Fact' as const,
        href: '/dashboard/facts',
      })),
      ...contents.map((c) => ({
        id: `content-${c.id}`,
        title: c.title || 'Untitled Draft',
        subtitle: `${c.status.replace(/_/g, ' ')} · ${c.issues.length} issue${c.issues.length === 1 ? '' : 's'}`,
        category: 'Draft' as const,
        href: c.status === 'IN_REVIEW' ? '/dashboard/approvals' : '/dashboard/review',
      })),
    ];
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
    console.error('[DashboardLayout] Failed to load workspace header context:', authError);
  }

  const pendingCount = workspace.pendingApprovalsCount + workspace.openIssuesCount;

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--text)] transition-colors duration-200">
      {/* 1. Collapsible Desktop Sidebar (240px expanded / 64px collapsed) */}
      <Sidebar workspaceName={workspace.name} pendingCount={pendingCount} role={user.role} />

      {/* 2. Main Content Area (expands/contracts smoothly with sidebar) */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <MobileNav workspaceName={workspace.name} pendingCount={pendingCount} role={user.role} />
        <Header
          user={user}
          workspace={workspace}
          workspaces={workspaces}
          notifications={notifications}
          searchItems={searchItems}
        />
        <main id="main-content" className="flex-1 p-4 sm:p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            <PageTransition>{children}</PageTransition>
          </div>
        </main>
      </div>
    </div>
  );
}
