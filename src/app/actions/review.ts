'use server';

import { revalidatePath } from 'next/cache';
import { Type } from '@google/genai';
import { prisma } from '@/lib/prisma';
import { requireUserWorkspace, checkRateLimit } from '@/lib/workspace';
import { formatGeminiError, generateContentResilient } from '@/lib/gemini';
import { captureServerEvent } from '@/lib/posthog-server';

export interface ReviewIssueResult {
  id: string;
  contentId: string;
  ruleId: string | null;
  ruleTitle?: string;
  flaggedPhrase?: string;
  severity: string;
  why: string;
  suggestedFix: string;
  status: string;
  aiAssisted: boolean;
  evidenceSource?: string;
}

export interface ReviewContentResult {
  id: string;
  title: string;
  bodyText: string;
  status: string;
  issues: ReviewIssueResult[];
}

export async function createDraft(
  input?: { title?: string; bodyText?: string } | FormData
): Promise<ReviewContentResult> {
  const { workspaceId, userId } = await requireUserWorkspace();

  let title = 'Untitled Draft';
  let bodyText = '';

  if (input instanceof FormData) {
    title = (input.get('title') as string) || title;
    bodyText = (input.get('bodyText') as string) || bodyText;
  } else if (input) {
    title = input.title || title;
    bodyText = input.bodyText || bodyText;
  }

  const content = await prisma.content.create({
    data: {
      workspaceId,
      title: title.trim(),
      bodyText: bodyText.trim().slice(0, 5000),
      status: 'DRAFT',
      createdById: userId,
    },
    include: { issues: { include: { rule: true }, orderBy: { id: 'asc' } } },
  });

  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/review');

  return {
    id: content.id,
    title: content.title,
    bodyText: content.bodyText,
    status: content.status,
    issues: [],
  };
}

export async function getReviewContent(contentId?: string): Promise<ReviewContentResult> {
  const { workspaceId, userId } = await requireUserWorkspace();

  let content = contentId
    ? await prisma.content.findFirst({
        where: { id: contentId, workspaceId },
        include: { issues: { include: { rule: true }, orderBy: { id: 'asc' } } },
      })
    : await prisma.content.findFirst({
        where: { workspaceId },
        include: { issues: { include: { rule: true }, orderBy: { id: 'asc' } } },
        orderBy: { id: 'desc' },
      });

  if (!content) {
    content = await prisma.content.create({
      data: {
        workspaceId,
        title: 'Untitled Draft',
        bodyText: '',
        status: 'DRAFT',
        createdById: userId,
      },
      include: { issues: { include: { rule: true }, orderBy: { id: 'asc' } } },
    });
  }

  return {
    id: content.id,
    title: content.title,
    bodyText: content.bodyText,
    status: content.status,
    issues: content.issues.map((iss) => ({
      id: iss.id,
      contentId: iss.contentId,
      ruleId: iss.ruleId,
      ruleTitle: iss.rule?.title || 'Brand Rule',
      severity: iss.severity,
      why: iss.explanation,
      suggestedFix: iss.suggestedFix,
      status: iss.status,
      aiAssisted: iss.aiAssisted,
    })),
  };
}

export async function saveDraftContent(contentId: string, bodyText: string, title?: string) {
  const { workspaceId, userId } = await requireUserWorkspace();

  if (bodyText.length > 5000) {
    throw new Error('Draft payload exceeds maximum allowed size of 5,000 characters.');
  }

  const content = await prisma.content.findFirst({
    where: { id: contentId, workspaceId },
  });

  if (!content) {
    throw new Error('Content not found or unauthorized.');
  }
  if (content.createdById && content.createdById !== userId) {
    throw new Error('Only the draft creator can edit this content.');
  }

  const updated = await prisma.content.update({
    where: { id: contentId },
    data: {
      bodyText,
      ...(title ? { title } : {}),
      status: 'DRAFT',
    },
  });

  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard/review');
  return updated;
}

interface ParsedGeminiIssue {
  rule_id?: string | null;
  issue_title?: string;
  flagged_phrase?: string;
  why?: string;
  severity?: string;
  suggested_fix?: string;
}

export async function runAIReview(
  contentId: string,
  currentBodyText?: string,
  currentTitle?: string
): Promise<ReviewIssueResult[]> {
  const { userId, workspaceId } = await requireUserWorkspace();

  const rateLimit = checkRateLimit(`review:${userId}`);
  if (!rateLimit.allowed) {
    throw new Error(
      `Rate limit exceeded: You can run AI Review 5 times per minute. Please try again in ${rateLimit.retryAfterSeconds} seconds.`
    );
  }

  let content = await prisma.content.findFirst({
    where: { id: contentId, workspaceId },
  });

  if (!content) {
    throw new Error(`Content with ID ${contentId} not found or unauthorized.`);
  }
  if (content.createdById && content.createdById !== userId) {
    throw new Error('Only the draft creator can run a new review.');
  }

  if (typeof currentBodyText === 'string') {
    if (currentBodyText.length > 5000) {
      throw new Error('Draft payload exceeds maximum allowed size of 5,000 characters.');
    }
    content = await prisma.content.update({
      where: { id: contentId },
      data: {
        bodyText: currentBodyText,
        ...(currentTitle ? { title: currentTitle } : {}),
        status: 'DRAFT',
      },
    });
  }

  if (!content.bodyText.trim()) {
    throw new Error('Please enter or scan draft copy before running an AI review.');
  }

  void captureServerEvent(userId, 'review_started', { content_id: contentId });

  const [rules, facts] = await Promise.all([
    prisma.rule.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.fact.findMany({
      where: { workspaceId },
      orderBy: { expiryDate: 'asc' },
    }),
  ]);

  const now = new Date();
  const rulesContext = rules.map((r) => ({
    id: r.id,
    title: r.title,
    severity: r.severity,
    type: r.type,
    version: r.version,
    definition: r.definition,
  }));

  const factsContext = facts.map((f) => ({
    id: f.id,
    claim: f.claim,
    evidenceSource: f.evidenceSource,
    expiryDate: f.expiryDate.toISOString().slice(0, 10),
    expired: f.expiryDate < now || f.status !== 'ACTIVE',
  }));

  const prompt = `You are Markwise, a deterministic brand governance and compliance reviewer.
Analyze the following draft copy against the workspace's active Brand Rules and Fact Vault evidence anchors.

Draft Copy:
"""
${content.bodyText}
"""

Active Workspace Brand Rules (${rulesContext.length}):
${JSON.stringify(rulesContext)}

Fact Vault Evidence Anchors (${factsContext.length}):
${JSON.stringify(factsContext)}

Instructions:
1. Flag any phrase that violates an active Brand Rule, makes an unsubstantiated superlative/absolute claim (e.g., "100% guaranteed", "fastest", "zero risk", "unbreakable") without matching active Fact Vault evidence, or relies on an EXPIRED Fact Vault anchor.
2. If Active Workspace Brand Rules is empty, still flag high-risk unsubstantiated marketing, performance, or legal claims under standard FTC advertising substantiation hygiene and mention that no custom rule is linked yet.
3. For every issue:
   - Set "flagged_phrase" to the EXACT verbatim substring from the Draft Copy that triggered the flag (keep it concise, 2-12 words).
   - Set "why" to a clear, causal explanation that quotes the exact flagged phrase in double quotes and cites the matched rule or missing/expired Fact Vault evidence.
   - Set "suggested_fix" to a drop-in compliant replacement phrase for "flagged_phrase".
   - Set "severity" strictly to "HIGH", "MEDIUM", or "LOW".
4. If the copy is fully compliant and makes no unsupported claims, return { "issues": [] }.`;

  let parsedIssues: ParsedGeminiIssue[] = [];

  try {
    const { response: geminiResponse } = await generateContentResilient({
      contents: prompt,
      primaryTimeoutMs: 16_000,
      fallbackTimeoutMs: 22_000,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  rule_id: { type: Type.STRING, nullable: true },
                  issue_title: { type: Type.STRING },
                  flagged_phrase: { type: Type.STRING },
                  why: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  suggested_fix: { type: Type.STRING },
                },
                required: [
                  'issue_title',
                  'flagged_phrase',
                  'why',
                  'severity',
                  'suggested_fix',
                ],
              },
            },
          },
          required: ['issues'],
        },
      },
    });

    const rawJson = (geminiResponse.text ?? '{"issues":[]}').trim();
    const parsed = JSON.parse(rawJson) as { issues?: ParsedGeminiIssue[] };
    if (Array.isArray(parsed.issues)) {
      parsedIssues = parsed.issues;
    }
  } catch (aiError: unknown) {
    console.error('[AI Review] Gemini API error:', aiError);
    const formatted = formatGeminiError(aiError, 'Upstream AI service error.');
    throw new Error(`AI Review failed: ${formatted.message}`);
  }

  await prisma.issue.deleteMany({
    where: {
      contentId,
      status: 'OPEN',
    },
  });

  const createdIssues: ReviewIssueResult[] = [];

  for (const item of parsedIssues) {
    const matchedRuleId =
      item.rule_id && rules.some((r) => r.id === item.rule_id) ? item.rule_id : null;
    const severityRaw = (item.severity || 'MEDIUM').toUpperCase();
    const cleanSeverity =
      severityRaw === 'HIGH' ? 'HIGH' : severityRaw === 'LOW' ? 'LOW' : 'MEDIUM';

    const cleanPhrase = (item.flagged_phrase || '').trim();
    let explanation = (
      item.why || 'Potential violation of brand compliance standards.'
    ).trim();
    if (cleanPhrase && !explanation.toLowerCase().includes(cleanPhrase.toLowerCase())) {
      explanation = `"${cleanPhrase}" — ${explanation}`;
    }

    const issue = await prisma.issue.create({
      data: {
        contentId,
        ruleId: matchedRuleId,
        severity: cleanSeverity,
        explanation,
        suggestedFix: item.suggested_fix || 'Review wording to ensure brand alignment.',
        status: 'OPEN',
        aiAssisted: true,
      },
      include: { rule: true },
    });

    createdIssues.push({
      id: issue.id,
      contentId: issue.contentId,
      ruleId: issue.ruleId,
      ruleTitle: item.issue_title || issue.rule?.title || 'Compliance Check',
      flaggedPhrase: cleanPhrase || undefined,
      severity: issue.severity,
      why: issue.explanation,
      suggestedFix: issue.suggestedFix,
      status: issue.status,
      aiAssisted: issue.aiAssisted,
    });
  }

  await prisma.publishLog.create({
    data: {
      contentId,
      status: 'REVIEW_SNAPSHOT',
      response: JSON.stringify({
        originalBodyText: content.bodyText,
        scannedAt: new Date().toISOString(),
        rulesEvaluated: rulesContext.length,
        factsEvaluated: factsContext.length,
        issuesFound: createdIssues.length,
      }),
    },
  });

  await prisma.content.update({
    where: { id: contentId },
    data: { status: 'IN_REVIEW' },
  });

  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard/approvals');

  return createdIssues;
}

export async function acceptIssue(issueId: string, newText: string): Promise<void> {
  const { workspaceId } = await requireUserWorkspace();

  const issue = await prisma.issue.findUnique({
    where: { id: issueId },
    include: { content: true },
  });

  if (!issue || !issue.content) {
    throw new Error(`Issue with ID ${issueId} not found.`);
  }

  if (issue.content.workspaceId !== workspaceId) {
    throw new Error('Unauthorized: Issue belongs to another workspace.');
  }

  if (newText) {
    await prisma.content.update({
      where: { id: issue.contentId },
      data: { bodyText: newText },
    });
  }

  await prisma.issue.update({
    where: { id: issueId },
    data: { status: 'ACCEPTED' },
  });

  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/review');
  revalidatePath('/dashboard/approvals');
}
