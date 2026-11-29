import { NextResponse, type NextRequest } from 'next/server';
import { Type } from '@google/genai';
import { createClient } from '@/utils/supabase/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/workspace';
import { formatGeminiError, generateContentResilient } from '@/lib/gemini';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

interface ParsedGeminiIssue {
  rule_id?: string | null;
  issue_title?: string;
  flagged_phrase?: string;
  why?: string;
  severity?: string;
  suggested_fix?: string;
}

function isAllowedOrigin(request: NextRequest): boolean {
  const requestedWith = request.headers.get('x-requested-with');
  if (requestedWith === 'XMLHttpRequest') return true;
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function resolveUserWorkspace() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user?.id) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, email: true, workspaceId: true },
  });

  if (!dbUser?.workspaceId) {
    return null;
  }

  return {
    userId: dbUser.id,
    workspaceId: dbUser.workspaceId,
  };
}

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const auth = await resolveUserWorkspace();
    if (!auth) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const rateLimit = checkRateLimit(`review:${auth.userId}`);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit reached. Please wait ${rateLimit.retryAfterSeconds} seconds before running another analysis.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const rawContentId = typeof body.contentId === 'string' ? body.contentId.trim() : '';
    const rawTitle = typeof body.title === 'string' ? body.title.trim() : '';
    const rawBodyText = typeof body.bodyText === 'string' ? body.bodyText : '';

    if (!rawBodyText.trim()) {
      return NextResponse.json(
        { error: 'Please enter or scan draft copy before running an AI review.' },
        { status: 400 }
      );
    }

    if (rawBodyText.length > 5000) {
      return NextResponse.json(
        { error: 'Draft payload exceeds maximum allowed size of 5,000 characters.' },
        { status: 400 }
      );
    }

    const cleanTitle = (rawTitle || 'Untitled Review Draft').slice(0, 180);
    const cleanBody = rawBodyText.slice(0, 5000);

    let content = rawContentId
      ? await prisma.content.findFirst({
          where: { id: rawContentId, workspaceId: auth.workspaceId },
        })
      : null;

    if (rawContentId && !content) {
      return NextResponse.json(
        { error: 'Content not found or unauthorized.' },
        { status: 404 }
      );
    }
    if (content?.createdById && content.createdById !== auth.userId) {
      return NextResponse.json(
        { error: 'Only the draft creator can run a new review.' },
        { status: 403 }
      );
    }

    if (!content) {
      content = await prisma.content.create({
        data: {
          workspaceId: auth.workspaceId,
          createdById: auth.userId,
          title: cleanTitle,
          bodyText: cleanBody,
          status: 'DRAFT',
        },
      });
    } else {
      content = await prisma.content.update({
        where: { id: content.id },
        data: {
          title: cleanTitle,
          bodyText: cleanBody,
          status: 'DRAFT',
        },
      });
    }

    if (request.signal.aborted) {
      return NextResponse.json({ canceled: true }, { status: 499 });
    }

    const [rules, facts] = await Promise.all([
      prisma.rule.findMany({
        where: { workspaceId: auth.workspaceId },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.fact.findMany({
        where: { workspaceId: auth.workspaceId },
        orderBy: { expiryDate: 'asc' },
      }),
    ]);

    const now = new Date();
    const rulesContext = rules.map((r) => ({
      id: r.id,
      title: r.title,
      severity: r.severity,
      definition: r.definition.slice(0, 320),
    }));

    const factsContext = facts.map((f) => ({
      claim: f.claim.slice(0, 240),
      source: f.evidenceSource.slice(0, 140),
      expiry: f.expiryDate.toISOString().slice(0, 10),
      expired: f.expiryDate < now || f.status !== 'ACTIVE',
    }));

    const systemInstruction = `You are Markwise, a fast, deterministic brand governance and compliance reviewer.
Evaluate the Draft Copy against the workspace's Active Brand Rules and Fact Vault anchors.
Rules:
1. Flag any phrase that violates an active Brand Rule, makes an unsubstantiated superlative/absolute claim (e.g., "100% guaranteed", "fastest", "zero risk", "unbreakable") without matching active Fact Vault evidence, or relies on an EXPIRED Fact Vault anchor.
2. If Active Brand Rules is empty, still flag high-risk unsubstantiated marketing, performance, or legal claims under standard FTC advertising substantiation standards and note no custom rule is linked yet.
3. Return at most the 8 highest-impact issues. Keep explanations crisp (1-2 sentences).
4. For every issue:
   - "flagged_phrase": EXACT verbatim substring from Draft Copy (2-12 words).
   - "why": concise causal explanation quoting the exact flagged phrase in double quotes and citing the matched rule or missing/expired Fact Vault anchor.
   - "suggested_fix": drop-in compliant replacement phrase for "flagged_phrase".
   - "severity": strictly "HIGH", "MEDIUM", or "LOW".
5. If fully compliant, return {"issues":[]}.`;

    const prompt = `Draft Copy:
"""
${content.bodyText}
"""

Active Brand Rules (${rulesContext.length}):
${JSON.stringify(rulesContext)}

Fact Vault Anchors (${factsContext.length}):
${JSON.stringify(factsContext)}`;

    const { response: geminiResponse } = await generateContentResilient({
      contents: prompt,
      signal: request.signal,
      primaryTimeoutMs: 16_000,
      fallbackTimeoutMs: 22_000,
      config: {
        systemInstruction,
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

    if (request.signal.aborted) {
      return NextResponse.json({ canceled: true }, { status: 499 });
    }

    const rawJson = (geminiResponse.text ?? '{"issues":[]}').trim();
    const parsed = JSON.parse(rawJson) as { issues?: ParsedGeminiIssue[] };
    const parsedIssues = Array.isArray(parsed.issues) ? parsed.issues : [];

    await prisma.issue.deleteMany({
      where: {
        contentId: content.id,
        status: 'OPEN',
      },
    });

    const ruleIdSet = new Set(rules.map((r) => r.id));
    const normalizedItems = parsedIssues.slice(0, 12).map((item) => {
      const matchedRuleId =
        item.rule_id && ruleIdSet.has(item.rule_id) ? item.rule_id : null;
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

      return {
        matchedRuleId,
        cleanSeverity,
        cleanPhrase,
        explanation,
        suggestedFix: item.suggested_fix || 'Review wording to ensure brand alignment.',
        issueTitle: item.issue_title,
      };
    });

    const [createdRecords] = await Promise.all([
      Promise.all(
        normalizedItems.map((norm) =>
          prisma.issue.create({
            data: {
              contentId: content.id,
              ruleId: norm.matchedRuleId,
              severity: norm.cleanSeverity,
              explanation: norm.explanation,
              suggestedFix: norm.suggestedFix,
              status: 'OPEN',
              aiAssisted: true,
            },
            include: { rule: true },
          })
        )
      ),
      prisma.publishLog.create({
        data: {
          contentId: content.id,
          status: 'REVIEW_SNAPSHOT',
          response: JSON.stringify({
            originalBodyText: content.bodyText,
            scannedAt: new Date().toISOString(),
            rulesEvaluated: rulesContext.length,
            factsEvaluated: factsContext.length,
            issuesFound: normalizedItems.length,
          }),
        },
      }),
      prisma.content.update({
        where: { id: content.id },
        data: { status: 'IN_REVIEW' },
      }),
    ]);

    const createdIssues = createdRecords.map((issue, idx) => ({
      id: issue.id,
      contentId: issue.contentId,
      ruleId: issue.ruleId,
      ruleTitle: normalizedItems[idx]?.issueTitle || issue.rule?.title || 'Compliance Check',
      flaggedPhrase: normalizedItems[idx]?.cleanPhrase || undefined,
      severity: issue.severity,
      why: issue.explanation,
      suggestedFix: issue.suggestedFix,
      status: issue.status,
      aiAssisted: issue.aiAssisted,
    }));

    return NextResponse.json({
      contentId: content.id,
      title: content.title,
      status: 'IN_REVIEW',
      issues: createdIssues,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return NextResponse.json({ canceled: true }, { status: 499 });
    }
    console.error('[API /api/review/analyze] Error:', err);
    const formatted = formatGeminiError(err, 'Unable to complete AI compliance review.');
    return NextResponse.json({ error: formatted.message }, { status: formatted.status });
  }
}
