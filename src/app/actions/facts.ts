'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import {
  invalidateUserWorkspaceCache,
  requireUserWorkspace,
} from '@/lib/workspace';

export interface CreateFactInput {
  claim: string;
  evidenceSource: string;
  expiryDate: string | Date;
  status?: string;
}

export interface RenewFactInput {
  expiryDate: string | Date;
  evidenceSource?: string;
  claim?: string;
}

/**
 * Fetch all facts strictly isolated to the user's workspace.
 */
export async function getFacts() {
  const { workspaceId } = await requireUserWorkspace();

  return prisma.fact.findMany({
    where: { workspaceId },
    orderBy: { id: 'desc' },
  });
}

/**
 * Create a new fact anchor strictly scoped to the authenticated user's workspace.
 */
export async function createFact(input: CreateFactInput) {
  const { workspaceId, userId } = await requireUserWorkspace();

  if (!input.claim?.trim()) {
    throw new Error('Claim description is required.');
  }
  if (!input.evidenceSource?.trim()) {
    throw new Error('Evidence source anchor is required.');
  }

  const parsedExpiry =
    typeof input.expiryDate === 'string'
      ? new Date(input.expiryDate)
      : input.expiryDate;

  const validExpiry = Number.isNaN(parsedExpiry.getTime())
    ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    : parsedExpiry;

  const isAlreadyExpired = validExpiry.getTime() < Date.now() - 24 * 60 * 60 * 1000;
  const computedStatus =
    input.status?.toUpperCase() === 'EXPIRED' || isAlreadyExpired ? 'EXPIRED' : 'ACTIVE';

  const newFact = await prisma.fact.create({
    data: {
      workspaceId,
      claim: input.claim.trim().slice(0, 500),
      evidenceSource: input.evidenceSource.trim().slice(0, 300),
      expiryDate: validExpiry,
      status: computedStatus,
    },
  });

  invalidateUserWorkspaceCache(userId);
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/facts');
  revalidatePath('/dashboard/review');
  return newFact;
}

/**
 * Renew or update an existing Fact Vault evidence anchor, clearing expiration/drift status.
 */
export async function renewFact(id: string, input: RenewFactInput) {
  const { workspaceId, userId } = await requireUserWorkspace();

  const existing = await prisma.fact.findFirst({
    where: { id, workspaceId },
  });

  if (!existing) {
    throw new Error('Fact anchor not found or unauthorized.');
  }

  const parsedExpiry =
    typeof input.expiryDate === 'string'
      ? new Date(input.expiryDate)
      : input.expiryDate;

  if (Number.isNaN(parsedExpiry.getTime())) {
    throw new Error('Please choose a valid renewal expiration date.');
  }

  const isExpired = parsedExpiry.getTime() < Date.now() - 24 * 60 * 60 * 1000;

  const updated = await prisma.fact.update({
    where: { id: existing.id },
    data: {
      expiryDate: parsedExpiry,
      evidenceSource: input.evidenceSource?.trim()
        ? input.evidenceSource.trim().slice(0, 300)
        : existing.evidenceSource,
      claim: input.claim?.trim() ? input.claim.trim().slice(0, 500) : existing.claim,
      status: isExpired ? 'EXPIRED' : 'ACTIVE',
    },
  });

  invalidateUserWorkspaceCache(userId);
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/facts');
  revalidatePath('/dashboard/review');
  return updated;
}

/**
 * Delete a fact anchor, verifying workspace ownership.
 */
export async function deleteFact(id: string) {
  const { workspaceId, userId } = await requireUserWorkspace();

  const fact = await prisma.fact.findFirst({
    where: { id, workspaceId },
  });

  if (!fact) {
    throw new Error('Fact not found or unauthorized.');
  }

  await prisma.fact.delete({
    where: { id },
  });

  invalidateUserWorkspaceCache(userId);
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/facts');
  revalidatePath('/dashboard/review');
  return { success: true };
}
