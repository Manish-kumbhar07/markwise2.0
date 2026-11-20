import { NextResponse, type NextRequest } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient } from '@/utils/supabase/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/workspace';

export const dynamic = 'force-dynamic';

const AI_TIMEOUT_MS = 25000;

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

function raceWithAbortAndTimeout<T>(
  promise: Promise<T>,
  signal: AbortSignal,
  timeoutMs: number
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Analysis canceled by user.', 'AbortError'));
      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Analysis canceled by user.', 'AbortError'));
    };

    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      reject(new Error('AI analysis timed out after 25 seconds. Please try again.'));
    }, timeoutMs);

    signal.addEventListener('abort', onAbort, { once: true });

    promise.then(
      (value) => {
        clearTimeout(timer);
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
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

    if (!content) {
      content = await prisma.content.create({
        data: {
          workspaceId: auth.workspaceId,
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

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API key is not configured on the server.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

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

    const geminiResponse = await raceWithAbortAndTimeout(
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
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
      }),
      request.signal,
      AI_TIMEOUT_MS
    );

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

    const createdIssues = [];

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
          contentId: content.id,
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
        contentId: content.id,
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
      where: { id: content.id },
      data: { status: 'IN_REVIEW' },
    });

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
    const message =
      err instanceof Error ? err.message : 'Unable to complete AI compliance review.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
