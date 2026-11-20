import { redirect } from 'next/navigation';
import { prisma } from './prisma';
import { createClient } from '../utils/supabase/server';
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  DEMO_WORKSPACE_ID,
} from './workspace-constants';

export { DEMO_USER_EMAIL, DEMO_USER_ID, DEMO_WORKSPACE_ID };

export interface UserWorkspaceContext {
  userId: string;
  userEmail: string;
  workspaceId: string;
  workspaceName: string;
}

// In-memory rate limiting map: identifier -> array of timestamps
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;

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
 */
export async function getOrCreateUserWorkspace(
  userId: string,
  email?: string
): Promise<UserWorkspaceContext> {
  const userEmail = email || `${userId}@markwise.app`;

  return prisma.$transaction(async (tx) => {
    // Check if user already exists with an assigned workspace (by id or email)
    let existingUser =
      (await tx.user.findUnique({
        where: { id: userId },
        include: { workspace: true },
      })) ??
      (await tx.user.findUnique({
        where: { email: userEmail },
        include: { workspace: true },
      }));

    if (existingUser && existingUser.workspaceId && existingUser.workspace) {
      return {
        userId: existingUser.id,
        userEmail: existingUser.email,
        workspaceId: existingUser.workspaceId,
        workspaceName: existingUser.workspace.name,
      };
    }

    // Create a clean isolated workspace with zero mock/demo records
    const workspaceName = 'My Workspace';
    const newWorkspace = await tx.workspace.create({
      data: {
        name: workspaceName,
      },
    });

    // Link user to the newly created workspace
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
      include: { workspace: true },
    });

    return {
      userId: existingUser.id,
      userEmail: existingUser.email,
      workspaceId: newWorkspace.id,
      workspaceName: newWorkspace.name,
    };
  });
}

/**
 * Fetch the current user using the Supabase server client.
 * Redirects to /login if no authenticated user is found.
 * Creates an isolated Workspace on the fly for that user if it doesn't exist.
 */
export async function requireUserWorkspace(): Promise<UserWorkspaceContext> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.id) {
    redirect('/login');
  }

  return await getOrCreateUserWorkspace(user.id, user.email);
}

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
