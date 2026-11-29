import { prisma } from '@/lib/prisma';

export type OnboardingIndustry = 'Healthcare' | 'Finance' | 'SaaS' | 'Consumer';

interface TemplateRule {
  title: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  type: string;
  definition: string;
}

export const INDUSTRY_TEMPLATES: Record<OnboardingIndustry, TemplateRule[]> = {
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
      definition: 'Keep copy concise, concrete, and free of vague buzzwords.',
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
      definition: 'Use plain, friendly language without hidden caveats or fine-print surprises.',
    },
  ],
};

export interface OnboardingPayloadInput {
  companyName?: string | null;
  industry?: string | null;
  ruleMode?: string | null;
  factClaim?: string | null;
  factSource?: string | null;
  destination?: string | null;
  skip?: boolean;
}

export interface NormalizedOnboardingInput {
  companyName: string;
  industry: OnboardingIndustry;
  ruleMode: 'template' | 'scratch';
  factClaim: string;
  factSource: string;
  destination: '/dashboard' | '/dashboard/review';
  skip: boolean;
}

export function normalizeOnboardingInput(input: OnboardingPayloadInput): NormalizedOnboardingInput {
  const rawCompany = typeof input.companyName === 'string' ? input.companyName.trim() : '';
  const companyName = rawCompany || 'My Workspace';

  const rawIndustry = typeof input.industry === 'string' ? input.industry.trim() : 'SaaS';
  const industry: OnboardingIndustry = (
    ['Healthcare', 'Finance', 'SaaS', 'Consumer'].includes(rawIndustry)
      ? rawIndustry
      : 'SaaS'
  ) as OnboardingIndustry;

  const skip = Boolean(input.skip);
  const ruleMode: 'template' | 'scratch' =
    skip || input.ruleMode?.trim() === 'scratch' ? 'scratch' : 'template';

  const factClaim = skip ? '' : typeof input.factClaim === 'string' ? input.factClaim.trim() : '';
  const factSource =
    typeof input.factSource === 'string' && input.factSource.trim()
      ? input.factSource.trim()
      : 'Verified Internal Record';

  const destination: '/dashboard' | '/dashboard/review' =
    !skip && input.destination?.trim() === '/dashboard/review'
      ? '/dashboard/review'
      : '/dashboard';

  return {
    companyName,
    industry,
    ruleMode,
    factClaim,
    factSource,
    destination,
    skip,
  };
}

export async function provisionOnboardingWorkspace(params: {
  userId: string;
  email?: string | null;
  input: NormalizedOnboardingInput;
}): Promise<{ workspaceId: string; companyName: string }> {
  const { userId, email, input } = params;
  const normalizedEmail = email?.trim().toLowerCase() || '';
  const userEmail = normalizedEmail || `${userId}@markwise.app`;
  const templateRules = input.ruleMode === 'template' ? INDUSTRY_TEMPLATES[input.industry] : [];

  return prisma.$transaction(async (tx) => {
    const existingUser =
      (await tx.user.findUnique({
        where: { id: userId },
        select: { id: true, workspaceId: true },
      })) ??
      (normalizedEmail
        ? await tx.user.findUnique({
            where: { email: userEmail },
            select: { id: true, workspaceId: true },
          })
        : null);

    const resolvedUserId = existingUser?.id || userId;
    const acceptedMemberships = existingUser?.workspaceId
      ? []
      : await tx.workspaceMember.findMany({
          where: { userId: resolvedUserId },
          select: { workspaceId: true, acceptedAt: true },
        });
    const acceptedMembership = acceptedMemberships.find((membership) => membership.acceptedAt);

    let workspaceId = existingUser?.workspaceId ?? acceptedMembership?.workspaceId ?? null;

    if (!workspaceId) {
      const workspace = await tx.workspace.create({
        data: {
          name: input.companyName,
          onboardingComplete: true,
        },
      });
      workspaceId = workspace.id;

      await tx.user.upsert({
        where: { id: resolvedUserId },
        update: {
          email: userEmail,
          workspaceId,
        },
        create: {
          id: userId,
          email: userEmail,
          workspaceId,
        },
      });
      await tx.workspaceMember.create({
        data: {
          workspaceId,
          userId: resolvedUserId,
          role: 'OWNER',
          acceptedAt: new Date(),
        },
      });
    } else {
      const existingMember = await tx.workspaceMember.findFirst({
        where: { userId: resolvedUserId, workspaceId },
        select: { id: true, workspaceId: true },
      });

      await tx.user.update({
        where: { id: resolvedUserId },
        data: { workspaceId },
      });

      await tx.workspace.update({
        where: { id: workspaceId },
        data: {
          onboardingComplete: true,
          ...(!input.skip || input.companyName !== 'My Workspace'
            ? { name: input.companyName }
            : {}),
        },
      });

      if (!existingMember) {
        await tx.workspaceMember.create({
          data: {
            workspaceId,
            userId: resolvedUserId,
            role: 'VIEWER',
            acceptedAt: new Date(),
          },
        });
      }
    }

    if (templateRules.length > 0) {
      const existingRuleCount = await tx.rule.count({
        where: { workspaceId },
      });
      if (existingRuleCount === 0) {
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
      }
    }

    if (input.factClaim) {
      const nextYear = new Date();
      nextYear.setFullYear(nextYear.getFullYear() + 1);
      await tx.fact.create({
        data: {
          workspaceId,
          claim: input.factClaim,
          evidenceSource: input.factSource,
          expiryDate: nextYear,
          status: 'ACTIVE',
        },
      });
    }

    if (input.destination === '/dashboard/review') {
      await tx.content.create({
        data: {
          workspaceId,
          title: `${input.companyName} Sample Launch Draft`,
          bodyText:
            'Our platform guarantees the fastest results in the industry with zero risk and 100% unbreakable security.',
          status: 'DRAFT',
        },
      });
    }

    return { workspaceId, companyName: input.companyName };
  });
}
