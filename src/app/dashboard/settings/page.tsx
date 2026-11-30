import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { getWorkspaces, type WorkspaceItem } from '@/app/actions/workspace';
import { SettingsView } from '@/components/dashboard/SettingsView';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const { workspaceId, userEmail } = await requireUserWorkspace();

  const [workspace, fetchedWorkspaces] = await Promise.all([
    prisma.workspace.findUnique({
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
    }).catch((err) => {
      console.error('[SettingsPage] Failed to load active workspace profile:', err);
      throw err;
    }),
    getWorkspaces().catch((err) => {
      console.error('[SettingsPage] Failed to load workspace list:', err);
      return null;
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

  return (
    <SettingsView
      initialWorkspace={currentWorkspace}
      initialWorkspaces={workspaces}
      userEmail={userEmail}
    />
  );
}
