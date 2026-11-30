import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { getCurrentUserRole } from '@/lib/auth-utils';
import { getWorkspaces, type WorkspaceItem } from '@/app/actions/workspace';
import { type TeamMemberRow } from '@/app/actions/team';
import { normalizeWorkspaceRole } from '@/lib/roles';
import { SettingsView } from '@/components/dashboard/SettingsView';
import { TeamManagementSection } from '@/components/dashboard/TeamManagementSection';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const [{ workspaceId, userEmail }, currentRole] = await Promise.all([
    requireUserWorkspace(),
    getCurrentUserRole(),
  ]);

  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    'http://localhost:3000'
  ).replace(/\/+$/, '');

  const [workspace, fetchedWorkspaces, rawMembers] = await Promise.all([
    prisma.workspace
      .findUnique({
        where: { id: workspaceId },
        select: {
          id: true,
          name: true,
          webhookUrl: true,
          _count: {
            select: {
              rules: true,
              facts: true,
              contents: true,
            },
          },
        },
      })
      .catch((err) => {
        console.error('[SettingsPage] Failed to load active workspace profile:', err);
        throw err;
      }),
    getWorkspaces().catch((err) => {
      console.error('[SettingsPage] Failed to load workspace list:', err);
      return null;
    }),
    prisma.workspaceMember
      .findMany({
        where: { workspaceId },
        include: {
          user: {
            select: { email: true },
          },
        },
        orderBy: { invitedAt: 'asc' },
      })
      .catch((err) => {
        console.error('[SettingsPage] Failed to load workspace members:', err);
        return [];
      }),
  ]);

  if (!workspace) {
    throw new Error('The active workspace settings could not be loaded.');
  }

  const currentWorkspace = {
    id: workspace.id,
    name: workspace.name,
    websiteUrl: workspace.webhookUrl || '',
    rulesCount: workspace._count.rules,
    factsCount: workspace._count.facts,
    contentsCount: workspace._count.contents,
  };
  const workspaces: WorkspaceItem[] =
    fetchedWorkspaces && fetchedWorkspaces.length > 0
      ? fetchedWorkspaces
      : [{ ...currentWorkspace, isCurrent: true }];

  const teamMembers: TeamMemberRow[] = rawMembers.map((m) => ({
    id: m.id,
    userId: m.userId,
    email: m.user?.email || m.invitedEmail || 'Pending Member',
    role: normalizeWorkspaceRole(m.role),
    status: m.acceptedAt ? ('Active' as const) : ('Pending' as const),
    inviteLink: !m.acceptedAt && m.inviteToken ? `${baseUrl}/invite/${m.inviteToken}` : null,
    invitedAt: m.invitedAt.toISOString(),
    acceptedAt: m.acceptedAt ? m.acceptedAt.toISOString() : null,
  }));

  return (
    <>
      <SettingsView
        initialWorkspace={currentWorkspace}
        initialWorkspaces={workspaces}
        userEmail={userEmail}
      />
      <TeamManagementSection
        members={teamMembers}
        currentUserRole={currentRole}
      />
    </>
  );
}
