import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import { createClient } from '../utils/supabase/server';
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  DEMO_WORKSPACE_ID,
} from './workspace-constants';
import { normalizeWorkspaceRole, type WorkspaceRole } from './roles';

export { DEMO_USER_EMAIL, DEMO_USER_ID, DEMO_WORKSPACE_ID };

export interface UserWorkspaceContext {
  userId: string;
  userEmail: string;
  workspaceId: string;
  workspaceName: string;
  role: WorkspaceRole;
}

// In-memory rate limiting map: identifier -> array of timestamps
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;

// Short-lived per-user workspace cache (15s TTL) to eliminate redundant user/workspace
// Postgres queries during rapid tab switching across the dashboard.
const WORKSPACE_CACHE_TTL_MS = 15 * 1000;
const userWorkspaceCache = new Map<
  string,
  { value: UserWorkspaceContext; expiresAt: number }
>();

function getWorkspaceMemberRole(
  memberships: Array<{ workspaceId: string; role: string }>,
  workspaceId: string
): WorkspaceRole {
  return normalizeWorkspaceRole(
    memberships.find((membership) => membership.workspaceId === workspaceId)?.role
  );
}

const genericWorkspaceCache = new Map<
  string,
  { value: unknown; expiresAt: number }
>();

export async function getOrSetWorkspaceCache<T>(
  cacheKey: string,
  ttlMs: number,
  loader: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const hit = genericWorkspaceCache.get(cacheKey);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }
  const value = await loader();
  genericWorkspaceCache.set(cacheKey, { value, expiresAt: now + ttlMs });
  return value;
}

export function invalidateUserWorkspaceCache(userId?: string): void {
  if (userId) {
    userWorkspaceCache.delete(userId);
    for (const key of Array.from(genericWorkspaceCache.keys())) {
      if (key.startsWith(`${userId}:`)) {
        genericWorkspaceCache.delete(key);
      }
    }
  } else {
    userWorkspaceCache.clear();
    genericWorkspaceCache.clear();
  }
}

/**
 * Enforce rate limiting per user (max 5 requests per minute)
 */
export function checkRateLimit(identifier: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const timestamps = rateLimitMap.get(identifier) || [];

  // Filter out timestamps older than the sliding window
  const activeTimestamps = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (activeTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldestInWindow = activeTimestamps[0];
    const retryAfter = Math.ceil((oldestInWindow + RATE_LIMIT_WINDOW_MS - now) / 1000);
    return { allowed: false, retryAfterSeconds: Math.max(1, retryAfter) };
  }

  activeTimestamps.push(now);
  rateLimitMap.set(identifier, activeTimestamps);
  return { allowed: true };
}

/**
 * Get or create an isolated, clean Workspace for a specific authenticated user (no mock data seeded).
 * Uses a fast non-transactional read first (99.9% of requests) and only opens a transaction
 * when onboarding a brand-new user without a workspace.
 */
export async function getOrCreateUserWorkspace(
  userId: string,
  email?: string,
  preferredWorkspaceName?: string
): Promise<UserWorkspaceContext> {
  const now = Date.now();
  const cached = userWorkspaceCache.get(userId);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const normalizedEmail = email?.trim().toLowerCase() || '';
  const userEmail = normalizedEmail || `${userId}@markwise.app`;

  // Fast single-query read path (avoids BEGIN/COMMIT transaction overhead on every navigation)
  const fastUser = await prisma.user.findFirst({
    where: {
      OR: [
        { id: userId },
        ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
      ],
    },
    select: {
      id: true,
      email: true,
      workspaceId: true,
      memberships: {
        select: { workspaceId: true, role: true },
      },
      workspace: {
        select: { name: true },
      },
    },
  });

  if (fastUser && fastUser.workspaceId && fastUser.workspace) {
    const ctx: UserWorkspaceContext = {
      userId: fastUser.id,
      userEmail: fastUser.email,
      workspaceId: fastUser.workspaceId,
      workspaceName: fastUser.workspace.name,
      role: getWorkspaceMemberRole(fastUser.memberships, fastUser.workspaceId),
    };
    userWorkspaceCache.set(userId, {
      value: ctx,
      expiresAt: now + WORKSPACE_CACHE_TTL_MS,
    });
    return ctx;
  }

  // First-time user provisioning path (transactional)
  const createdCtx = await prisma.$transaction(async (tx) => {
    let existingUser =
      (await tx.user.findUnique({
        where: { id: userId },
        include: {
          workspace: true,
          memberships: { select: { workspaceId: true, role: true } },
        },
      })) ??
      (await tx.user.findUnique({
        where: { email: userEmail },
        include: {
          workspace: true,
          memberships: { select: { workspaceId: true, role: true } },
        },
      }));

    if (existingUser && existingUser.workspaceId && existingUser.workspace) {
      return {
        userId: existingUser.id,
        userEmail: existingUser.email,
        workspaceId: existingUser.workspaceId,
        workspaceName: existingUser.workspace.name,
        role: getWorkspaceMemberRole(existingUser.memberships, existingUser.workspaceId),
      };
    }

    const workspaceName = preferredWorkspaceName?.trim() || 'My Workspace';
    const newWorkspace = await tx.workspace.create({
      data: {
        name: workspaceName,
      },
    });

    existingUser = await tx.user.upsert({
      where: { id: existingUser?.id || userId },
      update: {
        email: userEmail,
        workspaceId: newWorkspace.id,
      },
      create: {
        id: userId,
        email: userEmail,
        workspaceId: newWorkspace.id,
      },
      include: {
        workspace: true,
        memberships: { select: { workspaceId: true, role: true } },
      },
    });

    await tx.workspaceMember.create({
      data: {
        workspaceId: newWorkspace.id,
        userId: existingUser.id,
        role: 'OWNER',
        acceptedAt: new Date(),
      },
    });

    return {
      userId: existingUser.id,
      userEmail: existingUser.email,
      workspaceId: newWorkspace.id,
      workspaceName: newWorkspace.name,
      role: 'OWNER' as const,
    };
  });

  userWorkspaceCache.set(userId, {
    value: createdCtx,
    expiresAt: Date.now() + WORKSPACE_CACHE_TTL_MS,
  });

  return createdCtx;
}

/**
 * Fetch and verify the current authenticated user using Supabase Auth.
 * Deduplicated per-request via React cache() so DashboardLayout and child pages
 * share a single Supabase auth check instead of calling getUser() multiple times.
 */
export const requireUserWorkspace = cache(async (): Promise<UserWorkspaceContext> => {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.id) {
    redirect('/login');
  }

  const now = Date.now();
  const cached = userWorkspaceCache.get(user.id);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const normalizedEmail = user.email?.trim().toLowerCase() || '';

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { id: user.id },
        ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
      ],
    },
    select: {
      id: true,
      email: true,
      workspaceId: true,
      memberships: {
        select: { workspaceId: true, role: true },
      },
      workspace: {
        select: {
          name: true,
          _count: {
            select: { rules: true, facts: true, contents: true },
          },
        },
      },
    },
  });

  let hasOnboardingCookie = false;
  try {
    const cookieStore = await cookies();
    hasOnboardingCookie = cookieStore.get('markwise_onboarding_complete')?.value === '1';
  } catch {
    hasOnboardingCookie = false;
  }

  const workspaceCounts = existingUser?.workspace?._count;
  const hasExistingWorkspaceActivity = Boolean(
    existingUser?.workspace &&
      (existingUser.workspace.name !== 'My Workspace' ||
        (workspaceCounts &&
          (workspaceCounts.rules > 0 ||
            workspaceCounts.facts > 0 ||
            workspaceCounts.contents > 0)))
  );

  const isOnboarded =
    user.user_metadata?.onboardingComplete === true ||
    hasOnboardingCookie ||
    hasExistingWorkspaceActivity;

  if (!isOnboarded) {
    redirect('/onboarding');
  }

  if (!existingUser || !existingUser.workspaceId || !existingUser.workspace) {
    const preferredName =
      typeof user.user_metadata?.onboardingCompanyName === 'string'
        ? user.user_metadata.onboardingCompanyName
        : undefined;
    return getOrCreateUserWorkspace(user.id, user.email, preferredName);
  }

  const ctx: UserWorkspaceContext = {
    userId: existingUser.id,
    userEmail: existingUser.email,
    workspaceId: existingUser.workspaceId,
    workspaceName: existingUser.workspace.name,
    role: getWorkspaceMemberRole(existingUser.memberships, existingUser.workspaceId),
  };

  userWorkspaceCache.set(user.id, {
    value: ctx,
    expiresAt: now + WORKSPACE_CACHE_TTL_MS,
  });

  return ctx;
});

/**
 * Legacy demo workspace helper for public unauthenticated landing page simulations only.
 */
export async function getOrCreateDemoWorkspace() {
  return prisma.$transaction(async (transaction) => {
    const workspace = await transaction.workspace.upsert({
      where: { id: DEMO_WORKSPACE_ID },
      update: {},
      create: {
        id: DEMO_WORKSPACE_ID,
        name: 'Markwise Enterprise',
      },
    });

    await transaction.user.upsert({
      where: { email: DEMO_USER_EMAIL },
      update: { workspaceId: DEMO_WORKSPACE_ID },
      create: {
        id: DEMO_USER_ID,
        email: DEMO_USER_EMAIL,
        workspaceId: DEMO_WORKSPACE_ID,
      },
    });

    return workspace;
  });
}
