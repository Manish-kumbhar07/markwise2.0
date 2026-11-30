'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { invalidateUserWorkspaceCache, requireUserWorkspace } from '@/lib/workspace';

export interface WorkspaceItem {
  id: string;
  name: string;
  websiteUrl: string;
  isCurrent: boolean;
  rulesCount: number;
  factsCount: number;
  contentsCount: number;
}

export interface WorkspaceStats {
  rulesCount: number;
  factsCount: number;
  pendingCount: number;
  approvalsCount: number;
}

/**
 * Get all workspaces accessible by the current authenticated user.
 */
export async function getWorkspaces(): Promise<WorkspaceItem[]> {
  const { userId, workspaceId } = await requireUserWorkspace();

  let workspaces = await prisma.workspace.findMany({
    where: {
      OR: [
        { users: { some: { id: userId } } },
        { id: workspaceId },
      ],
    },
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
    orderBy: { name: 'asc' },
  });

  if (workspaces.length === 0) {
    const defaultWs = await prisma.workspace.create({
      data: {
        name: 'My Workspace',
        users: {
          connect: { id: userId },
        },
      },
      include: {
        _count: {
          select: {
            rules: true,
            facts: true,
            contents: true,
          },
        },
      },
    });

    await prisma.user.update({
      where: { id: userId },
      data: { workspaceId: defaultWs.id },
    });
    await prisma.workspaceMember.create({
      data: { workspaceId: defaultWs.id, userId, role: 'OWNER' },
    });

    workspaces = [defaultWs];
  }

  return workspaces.map((ws) => ({
    id: ws.id,
    name: ws.name,
    websiteUrl: ws.webhookUrl || '',
    isCurrent: ws.id === workspaceId,
    rulesCount: ws._count.rules,
    factsCount: ws._count.facts,
    contentsCount: ws._count.contents,
  }));
}

/**
 * Update the current workspace's brand name and primary website URL.
 */
export async function updateWorkspaceSettings(input: {
  name: string;
  websiteUrl?: string;
}): Promise<{ id: string; name: string; websiteUrl: string }> {
  const { userId, workspaceId } = await requireUserWorkspace();

  const cleanName = input.name.trim();
  if (!cleanName) {
    throw new Error('Workspace name is required.');
  }

  const rawUrl = (input.websiteUrl || '').trim();
  let cleanUrl: string | null = null;
  if (rawUrl) {
    const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    try {
      new URL(normalized);
      cleanUrl = normalized;
    } catch {
      throw new Error('Please enter a valid website URL (e.g. https://yourbrand.com).');
    }
  }

  const updated = await prisma.workspace.update({
    where: { id: workspaceId },
    data: {
      name: cleanName,
      webhookUrl: cleanUrl,
    },
  });

  invalidateUserWorkspaceCache(userId);
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/settings');
  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard/approvals');

  return {
    id: updated.id,
    name: updated.name,
    websiteUrl: updated.webhookUrl || '',
  };
}

/**
 * Clear drafts or all workspace content records (rules, facts, drafts) cleanly.
 */
export async function clearWorkspaceData(scope: 'drafts' | 'all'): Promise<{ success: boolean }> {
  const { workspaceId } = await requireUserWorkspace();

  if (scope === 'drafts') {
    await prisma.content.deleteMany({ where: { workspaceId } });
  } else {
    await prisma.$transaction([
      prisma.content.deleteMany({ where: { workspaceId } }),
      prisma.rule.deleteMany({ where: { workspaceId } }),
      prisma.fact.deleteMany({ where: { workspaceId } }),
    ]);
  }

  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/rules');
  revalidatePath('/dashboard/facts');
  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard/approvals');
  revalidatePath('/dashboard/settings');

  return { success: true };
}

/**
 * Server Action to create a new Workspace and link it to the user.
 */
export async function createWorkspace(formData: FormData | { name: string }): Promise<WorkspaceItem> {
  const { userId } = await requireUserWorkspace();

  let name = '';
  if (formData instanceof FormData) {
    name = (formData.get('name') as string)?.trim() || '';
  } else if (formData && typeof formData.name === 'string') {
    name = formData.name.trim();
  }

  if (!name) {
    throw new Error('Workspace name is required.');
  }

  const newWorkspace = await prisma.workspace.create({
    data: {
      name,
      users: {
        connect: { id: userId },
      },
    },
    include: {
      _count: {
        select: {
          rules: true,
          facts: true,
          contents: true,
        },
      },
    },
  });

  // Switch the user to the newly created workspace
  await prisma.user.update({
    where: { id: userId },
    data: { workspaceId: newWorkspace.id },
  });
  await prisma.workspaceMember.create({
    data: { workspaceId: newWorkspace.id, userId, role: 'OWNER' },
  });

  invalidateUserWorkspaceCache(userId);
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/rules');
  revalidatePath('/dashboard/facts');
  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard/approvals');
  revalidatePath('/dashboard/settings');

  return {
    id: newWorkspace.id,
    name: newWorkspace.name,
    websiteUrl: newWorkspace.webhookUrl || '',
    isCurrent: true,
    rulesCount: 0,
    factsCount: 0,
    contentsCount: 0,
  };
}

/**
 * Switch active workspace for the authenticated user.
 */
export async function switchWorkspace(targetWorkspaceId: string): Promise<{ success: boolean }> {
  const { userId } = await requireUserWorkspace();

  const workspace = await prisma.workspace.findUnique({
    where: { id: targetWorkspaceId },
  });

  if (!workspace) {
    throw new Error('Workspace not found.');
  }

  await prisma.user.update({
    where: { id: userId },
    data: { workspaceId: targetWorkspaceId },
  });

  invalidateUserWorkspaceCache(userId);
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/rules');
  revalidatePath('/dashboard/facts');
  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard/approvals');
  revalidatePath('/dashboard/settings');
  return { success: true };
}

/**
 * Real aggregated counts for the current active workspace.
 */
export async function getWorkspaceStats(targetWorkspaceId?: string): Promise<WorkspaceStats> {
  const { workspaceId: activeWsId } = await requireUserWorkspace();
  const workspaceId = targetWorkspaceId || activeWsId;

  const [rulesCount, factsCount, pendingCount, approvalsCount] = await Promise.all([
    prisma.rule.count({
      where: { workspaceId },
    }),
    prisma.fact.count({
      where: { workspaceId },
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
        status: 'IN_REVIEW',
      },
    }),
  ]);

  return {
    rulesCount,
    factsCount,
    pendingCount,
    approvalsCount,
  };
}
