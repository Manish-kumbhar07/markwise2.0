'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { buildAuthCookieOptions, isHttpsContext } from '@/utils/supabase/cookie-options';
import { prisma } from '@/lib/prisma';
import { invalidateUserWorkspaceCache } from '@/lib/workspace';

export type OnboardingIndustry = 'Healthcare' | 'Finance' | 'SaaS' | 'Consumer';

interface TemplateRule {
  title: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  type: string;
  definition: string;
}

const INDUSTRY_TEMPLATES: Record<OnboardingIndustry, TemplateRule[]> = {
  Healthcare: [
    {
      title: 'No unverified clinical cure claims',
      severity: 'HIGH',
      type: 'COMPLIANCE',
      definition:
        'Do not claim that any product cures, treats, or prevents a disease without an approved clinical citation in the Fact Vault.',
    },
    {
      title: 'HIPAA & patient privacy accuracy',
      severity: 'HIGH',
      type: 'LEGAL',
      definition:
        'Never state absolute privacy guarantees (e.g., "100% breach-proof"). Use accurate descriptions of HIPAA-aligned safeguards.',
    },
    {
      title: 'Accessible patient-first language',
      severity: 'LOW',
      type: 'TONE',
      definition:
        'Prefer clear, empathetic language over dense medical jargon in public-facing marketing copy.',
    },
  ],
  Finance: [
    {
      title: 'No guaranteed return or zero-risk claims',
      severity: 'HIGH',
      type: 'COMPLIANCE',
      definition:
        'Prohibit phrases like "guaranteed returns", "zero risk", or "risk-free" in investment or lending communications.',
    },
    {
      title: 'Substantiate APR & fee comparisons',
      severity: 'HIGH',
      type: 'FACTUAL',
      definition:
        'All rate, fee, or savings claims must reference a current, non-expired Fact Vault benchmark with clear disclosures.',
    },
    {
      title: 'Balanced risk disclosure tone',
      severity: 'MEDIUM',
      type: 'TONE',
      definition:
        'Ensure promotional headlines are paired with balanced, non-misleading language regarding eligibility and terms.',
    },
  ],
  SaaS: [
    {
      title: 'No unverified performance superlatives',
      severity: 'HIGH',
      type: 'FACTUAL',
      definition:
        'Avoid absolute claims such as "fastest", "number one", or "guarantees 100% uptime" unless backed by a verified Fact Vault benchmark.',
    },
    {
      title: 'Accurate security & compliance claims',
      severity: 'HIGH',
      type: 'COMPLIANCE',
      definition:
        'Only cite SOC 2, ISO 27001, or GDPR readiness using exact, approved wording from the Fact Vault.',
    },
    {
      title: 'Confident, outcome-focused B2B voice',
      severity: 'LOW',
      type: 'TONE',
      definition:
        'Keep copy concise, concrete, and free of vague buzzwords.',
    },
  ],
  Consumer: [
    {
      title: 'Substantiate sustainability & eco claims',
      severity: 'HIGH',
      type: 'COMPLIANCE',
      definition:
        'Avoid broad claims like "100% eco-friendly" or "carbon neutral" without specific certification evidence.',
    },
    {
      title: 'Verify promotional & pricing superlatives',
      severity: 'MEDIUM',
      type: 'FACTUAL',
      definition:
        'Claims such as "lowest price" or "best-selling" must cite a verified source and effective date.',
    },
    {
      title: 'Clear, transparent customer tone',
      severity: 'LOW',
      type: 'TONE',
      definition:
        'Use plain, friendly language without hidden caveats or fine-print surprises.',
    },
  ],
};

export async function completeOnboarding(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user?.id) {
    redirect('/login');
  }

  const companyName =
    (formData.get('companyName') as string | null)?.trim() || 'My Workspace';
  const rawIndustry = (formData.get('industry') as string | null)?.trim() || 'SaaS';
  const industry: OnboardingIndustry = (
    ['Healthcare', 'Finance', 'SaaS', 'Consumer'].includes(rawIndustry)
      ? rawIndustry
      : 'SaaS'
  ) as OnboardingIndustry;
  const ruleMode =
    (formData.get('ruleMode') as string | null)?.trim() === 'scratch'
      ? 'scratch'
      : 'template';
  const factClaim = (formData.get('factClaim') as string | null)?.trim() || '';
  const factSource =
    (formData.get('factSource') as string | null)?.trim() || 'Verified Internal Record';
  const destination: '/dashboard' | '/dashboard/review' =
    (formData.get('destination') as string | null)?.trim() === '/dashboard/review'
      ? '/dashboard/review'
      : '/dashboard';

  const userEmail = user.email || `${user.id}@markwise.app`;
  const templateRules = ruleMode === 'template' ? INDUSTRY_TEMPLATES[industry] : [];

  try {
    await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({
        where: { id: user.id },
        select: { id: true, workspaceId: true },
      });

      let workspaceId = existingUser?.workspaceId ?? null;

      if (!workspaceId) {
        const workspace = await tx.workspace.create({
          data: {
            name: companyName,
          },
        });
        workspaceId = workspace.id;

        await tx.user.upsert({
          where: { id: user.id },
          update: {
            email: userEmail,
            workspaceId,
          },
          create: {
            id: user.id,
            email: userEmail,
            workspaceId,
          },
        });
      } else {
        await tx.workspace.update({
          where: { id: workspaceId },
          data: {
            name: companyName,
          },
        });
      }

      for (const rule of templateRules) {
        await tx.rule.create({
          data: {
            workspaceId,
            title: rule.title,
            severity: rule.severity,
            type: rule.type,
            definition: rule.definition,
            version: 1,
            currentVersion: 1,
          },
        });
      }

      if (factClaim) {
        const nextYear = new Date();
        nextYear.setFullYear(nextYear.getFullYear() + 1);
        await tx.fact.create({
          data: {
            workspaceId,
            claim: factClaim,
            evidenceSource: factSource,
            expiryDate: nextYear,
            status: 'ACTIVE',
          },
        });
      }

      if (destination === '/dashboard/review') {
        await tx.content.create({
          data: {
            workspaceId,
            title: `${companyName} Sample Launch Draft`,
            bodyText:
              'Our platform guarantees the fastest results in the industry with zero risk and 100% unbreakable security.',
            status: 'DRAFT',
          },
        });
      }
    });

    try {
      await supabase.auth.updateUser({
        data: { onboardingComplete: true },
      });
    } catch {
      // Non-fatal if metadata update fails in demo/offline mode
    }

    let headerList: Headers | null = null;
    try {
      headerList = await headers();
    } catch {
      headerList = null;
    }
    const isHttps = isHttpsContext(headerList);
    const cookieStore = await cookies();
    cookieStore.set(
      'markwise_onboarding_complete',
      '1',
      buildAuthCookieOptions(
        {
          path: '/',
          maxAge: 60 * 60 * 24 * 365,
        },
        isHttps
      )
    );

    invalidateUserWorkspaceCache(user.id);
    revalidatePath('/dashboard', 'layout');
    revalidatePath('/dashboard');
    revalidatePath('/onboarding');
    revalidatePath('/dashboard/rules');
    revalidatePath('/dashboard/facts');
    revalidatePath('/dashboard/review');

    return { success: true as const, destination };
  } catch (err: unknown) {
    console.error('[Onboarding] Failed to complete onboarding:', err);
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Unable to finish workspace setup. Please try again.';
    return { success: false as const, error: message };
  }
}
