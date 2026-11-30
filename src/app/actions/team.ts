'use server';

import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { getCurrentUserRole } from '@/lib/auth-utils';
import { invalidateUserWorkspaceCache, requireUserWorkspace } from '@/lib/workspace';
import { WORKSPACE_ROLES, type WorkspaceRole } from '@/lib/roles';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface TeamMemberRow {
  id: string;
  userId: string | null;
  email: string;
  role: WorkspaceRole;
  status: 'Active' | 'Pending';
  inviteLink: string | null;
  invitedAt: string;
  acceptedAt: string | null;
}

function getAppBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'http://localhost:3000')
    .replace(/\/+$/, '');
}

export async function inviteUser(
  email: string,
  role: string
): Promise<{ inviteLink: string }> {
  const [currentRole, { workspaceId, userId }] = await Promise.all([
    getCurrentUserRole(),
    requireUserWorkspace(),
  ]);

  if (currentRole !== 'OWNER') {
    throw new Error('Only workspace owners can invite team members.');
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const normalizedRole = role.trim().toUpperCase() as WorkspaceRole;
  const invitableRoles: WorkspaceRole[] = [
    'CONTENT_CREATOR',
    'BRAND_REVIEWER',
    'LEGAL_REVIEWER',
    'PUBLISHER',
    'VIEWER',
  ];
  if (!invitableRoles.includes(normalizedRole)) {
    throw new Error('Please select a valid workspace role.');
  }

  const existingMember = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      OR: [
        { invitedEmail: cleanEmail },
        { user: { email: cleanEmail } },
      ],
    },
    select: { id: true },
  });

  if (existingMember) {
    throw new Error('This email is already a member or has a pending invite in this workspace.');
  }

  const token = crypto.randomUUID();
  const created = await prisma.workspaceMember.create({
    data: {
      workspaceId,
      userId: null,
      invitedEmail: cleanEmail,
      inviteToken: token,
      role: normalizedRole,
      acceptedAt: null,
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: userId,
      entityType: 'WORKSPACE_MEMBER',
      entityId: created.id,
      action: 'MEMBER_INVITED',
      metadata: {
        email: cleanEmail,
        role: normalizedRole,
      },
    },
  });

  revalidatePath('/dashboard/settings');

  return {
    inviteLink: `${getAppBaseUrl()}/invite/${token}`,
  };
}

export async function acceptInvite(token: string): Promise<{ workspaceId: string }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('Invalid or expired invite');
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user?.id) {
    throw new Error('Please sign in to accept this invite.');
  }

  const invite = await prisma.workspaceMember.findUnique({
    where: { inviteToken: cleanToken },
    select: {
      id: true,
      workspaceId: true,
      role: true,
      acceptedAt: true,
    },
  });

  if (!invite || invite.acceptedAt) {
    throw new Error('Invalid or expired invite');
  }

  const userEmail = (user.email || `${user.id}@markwise.app`).trim().toLowerCase();

  await prisma.$transaction(async (tx) => {
    const existingMembership = await tx.workspaceMember.findFirst({
      where: {
        workspaceId: invite.workspaceId,
        userId: user.id,
      },
      select: { id: true },
    });

    await tx.user.upsert({
      where: { id: user.id },
      update: {
        email: userEmail,
        workspaceId: invite.workspaceId,
      },
      create: {
        id: user.id,
        email: userEmail,
        workspaceId: invite.workspaceId,
      },
    });

    if (existingMembership && existingMembership.id !== invite.id) {
      await tx.workspaceMember.update({
        where: { id: existingMembership.id },
        data: {
          role: invite.role,
          acceptedAt: new Date(),
        },
      });
      await tx.workspaceMember.delete({
        where: { id: invite.id },
      });
    } else {
      await tx.workspaceMember.update({
        where: { id: invite.id },
        data: {
          userId: user.id,
          acceptedAt: new Date(),
          inviteToken: null,
        },
      });
    }

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        entityType: 'WORKSPACE_MEMBER',
        entityId: invite.id,
        action: 'INVITE_ACCEPTED',
        metadata: {
          workspaceId: invite.workspaceId,
          role: invite.role,
        },
      },
    });
  });

  invalidateUserWorkspaceCache(user.id);
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/settings');

  return { workspaceId: invite.workspaceId };
}

export async function removeMember(memberId: string): Promise<{ success: true }> {
  const [currentRole, { workspaceId, userId }] = await Promise.all([
    getCurrentUserRole(),
    requireUserWorkspace(),
  ]);

  if (currentRole !== 'OWNER') {
    throw new Error('Only workspace owners can remove team members.');
  }

  const target = await prisma.workspaceMember.findFirst({
    where: { id: memberId, workspaceId },
    select: {
      id: true,
      userId: true,
      invitedEmail: true,
      role: true,
    },
  });

  if (!target) {
    throw new Error('Team member not found.');
  }

  if (target.role === 'OWNER') {
    const ownerCount = await prisma.workspaceMember.count({
      where: { workspaceId, role: 'OWNER' },
    });
    if (ownerCount <= 1) {
      throw new Error('Cannot remove the last workspace owner.');
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.workspaceMember.delete({
      where: { id: target.id },
    });

    if (target.userId) {
      await tx.user.updateMany({
        where: { id: target.userId, workspaceId },
        data: { workspaceId: null },
      });
    }

    await tx.auditEvent.create({
      data: {
        actorId: userId,
        entityType: 'WORKSPACE_MEMBER',
        entityId: target.id,
        action: 'MEMBER_REMOVED',
        metadata: {
          removedUserId: target.userId,
          invitedEmail: target.invitedEmail,
          role: target.role,
        },
      },
    });
  });

  if (target.userId) {
    invalidateUserWorkspaceCache(target.userId);
  }
  revalidatePath('/dashboard/settings');

  return { success: true };
}

export async function updateMemberRole(
  memberId: string,
  newRole: string
): Promise<{ success: true }> {
  const [currentRole, { workspaceId, userId }] = await Promise.all([
    getCurrentUserRole(),
    requireUserWorkspace(),
  ]);

  if (currentRole !== 'OWNER') {
    throw new Error('Only workspace owners can update member roles.');
  }

  const normalizedRole = newRole.trim().toUpperCase() as WorkspaceRole;
  if (!WORKSPACE_ROLES.includes(normalizedRole)) {
    throw new Error('Invalid workspace role.');
  }

  const target = await prisma.workspaceMember.findFirst({
    where: { id: memberId, workspaceId },
    select: { id: true, userId: true, role: true },
  });

  if (!target) {
    throw new Error('Team member not found.');
  }

  if (target.role === 'OWNER' && normalizedRole !== 'OWNER') {
    const ownerCount = await prisma.workspaceMember.count({
      where: { workspaceId, role: 'OWNER' },
    });
    if (ownerCount <= 1) {
      throw new Error('Cannot demote the last workspace owner.');
    }
  }

  await prisma.workspaceMember.update({
    where: { id: target.id },
    data: { role: normalizedRole },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: userId,
      entityType: 'WORKSPACE_MEMBER',
      entityId: target.id,
      action: 'MEMBER_ROLE_UPDATED',
      metadata: {
        previousRole: target.role,
        newRole: normalizedRole,
      },
    },
  });

  if (target.userId) {
    invalidateUserWorkspaceCache(target.userId);
  }
  revalidatePath('/dashboard/settings');

  return { success: true };
}
