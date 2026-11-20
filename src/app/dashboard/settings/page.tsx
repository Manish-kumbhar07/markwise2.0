import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { getWorkspaces } from '@/app/actions/workspace';
import { SettingsView } from '@/components/dashboard/SettingsView';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const { workspaceId, workspaceName, userEmail } = await requireUserWorkspace();

  const [workspace, workspaces] = await Promise.all([
    prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        _count: {
          select: {
            rules: true,
            facts: true,
            contents: true,
          },
        },
      },
    }),
    getWorkspaces(),
  ]);

  return (
    <SettingsView
      initialWorkspace={{
        id: workspace?.id || workspaceId,
        name: workspace?.name || workspaceName,
        websiteUrl: workspace?.webhookUrl || '',
        rulesCount: workspace?._count.rules ?? 0,
        factsCount: workspace?._count.facts ?? 0,
        contentsCount: workspace?._count.contents ?? 0,
      }}
      initialWorkspaces={workspaces}
      userEmail={userEmail}
    />
  );
}
