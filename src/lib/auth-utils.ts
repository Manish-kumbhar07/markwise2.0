import { createClient } from '@/utils/supabase/server';
import { prisma } from '@/lib/prisma';
import { normalizeWorkspaceRole, type WorkspaceRole } from '@/lib/roles';

/**
 * Server-only helper to resolve the authenticated user's WorkspaceMember role.
 * Defaults safely to "VIEWER" if unauthenticated, without a workspace, or unmapped.
 */
export async function getCurrentUserRole(): Promise<WorkspaceRole> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user?.id) {
      return 'VIEWER';
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { workspaceId: true },
    });

    if (!dbUser?.workspaceId) {
      return 'VIEWER';
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: dbUser.workspaceId,
          userId: user.id,
        },
      },
      select: { role: true },
    });

    if (!membership?.role) {
      return 'VIEWER';
    }

    return normalizeWorkspaceRole(membership.role);
  } catch {
    return 'VIEWER';
  }
}
