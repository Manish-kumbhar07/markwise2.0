import { NextResponse, type NextRequest } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient } from '@/utils/supabase/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, invalidateUserWorkspaceCache } from '@/lib/workspace';
import { extractFlaggedPhraseFromExplanation } from '@/lib/redline';

export const dynamic = 'force-dynamic';

const AI_TIMEOUT_MS = 20000;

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

async function resolveAuth() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user?.id) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, email: true, workspaceId: true },
  });
  if (!dbUser?.workspaceId) return null;

  return {
    userId: dbUser.id,
    userEmail: dbUser.email,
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
      reject(new DOMException('Synthesis canceled by user.', 'AbortError'));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Synthesis canceled by user.', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      reject(new Error('Rule synthesis timed out. You can still edit and save manually.'));
    }, timeoutMs);

    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (v) => {
        clearTimeout(timer);
        signal.removeEventListener('abort', onAbort);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        signal.removeEventListener('abort', onAbort);
        reject(e);
      }
    );
  });
}

function normalizeSeverity(raw?: string): 'HIGH' | 'MEDIUM' | 'LOW' {
  const up = (raw || 'MEDIUM').toUpperCase();
  if (up === 'HIGH') return 'HIGH';
  if (up === 'LOW') return 'LOW';
  return 'MEDIUM';
}

function normalizeRuleType(raw?: string): 'TERMINOLOGY' | 'LEGAL' | 'TONE' | 'STYLE' {
  const up = (raw || 'TERMINOLOGY').toUpperCase();
  if (up === 'LEGAL' || up === 'TONE' || up === 'STYLE' || up === 'TERMINOLOGY') {
    return up;
  }
  return 'TERMINOLOGY';
}

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const auth = await resolveAuth();
    if (!auth) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const issueId = typeof body.issueId === 'string' ? body.issueId.trim() : '';
    const mode = body.mode === 'commit' ? 'commit' : 'synthesize';

    if (!issueId) {
      return NextResponse.json({ error: 'issueId is required.' }, { status: 400 });
    }

    const issue = await prisma.issue.findUnique({
      where: { id: issueId },
      include: {
        content: { select: { id: true, title: true, workspaceId: true } },
        rule: { select: { id: true, title: true, version: true, currentVersion: true, type: true } },
      },
    });

    if (!issue || !issue.content || issue.content.workspaceId !== auth.workspaceId) {
      return NextResponse.json(
        { error: 'Correction record not found in your workspace.' },
        { status: 404 }
      );
    }

    const existingRules = await prisma.rule.findMany({
      where: { workspaceId: auth.workspaceId },
      select: {
        id: true,
        title: true,
        definition: true,
        severity: true,
        type: true,
        version: true,
        currentVersion: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 40,
    });

    if (mode === 'synthesize') {
      const limit = checkRateLimit(`promote-synth:${auth.userId}`);
      if (!limit.allowed) {
        return NextResponse.json(
          {
            error: `Rate limit reached. Please wait ${limit.retryAfterSeconds} seconds before synthesizing another rule.`,
          },
          { status: 429 }
        );
      }

      const flaggedPhrase =
        extractFlaggedPhraseFromExplanation(issue.explanation) || 'flagged claim';

      const fallbackDraft = {
        action: issue.rule ? ('UPGRADE_EXISTING' as const) : ('CREATE_NEW' as const),
        targetRuleId: issue.rule?.id || null,
        title: issue.rule?.title || `Avoid Unverified Claim: "${flaggedPhrase.slice(0, 42)}"`,
        definition: `Do not use phrasing such as "${flaggedPhrase}" without verified Fact Vault evidence. Prefer compliant alternatives such as "${issue.suggestedFix}". Rationale: ${issue.explanation}`,
        severity: normalizeSeverity(issue.severity),
        type: normalizeRuleType(issue.rule?.type),
        changeReason: `Synthesized from accepted fix on "${issue.content.title}": replaced "${flaggedPhrase}" with "${issue.suggestedFix}".`,
      };

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return NextResponse.json({
          proposal: fallbackDraft,
          existingRules,
          aiSynthesized: false,
        });
      }

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const prompt = `You are Markwise's Brand Policy Architect.
A human reviewer accepted a specific copy correction on a draft titled "${issue.content.title}".
Generalize this specific correction into a crisp, reusable, organization-wide Brand Governance Rule so future drafts never repeat the same violation.

Accepted Correction Details:
- Flagged Phrase: "${flaggedPhrase}"
- Why It Was Flagged: ${issue.explanation}
- Accepted Compliant Fix: "${issue.suggestedFix}"
- Original Issue Severity: ${issue.severity}
- Linked Rule (if any): ${issue.rule ? `${issue.rule.title} (id: ${issue.rule.id})` : 'None'}

Existing Workspace Brand Rules (${existingRules.length}):
${JSON.stringify(existingRules.map((r) => ({ id: r.id, title: r.title, type: r.type, severity: r.severity, definition: r.definition })))}

Instructions:
1. Decide whether this correction is best codified as a NEW Brand Rule ("CREATE_NEW") or as an upgrade/refinement to one of the Existing Workspace Brand Rules ("UPGRADE_EXISTING", providing its exact "target_rule_id").
2. Write a concise, authoritative "title" (4-9 words).
3. Write a clear, deterministic "definition" (2-3 sentences) specifying what phrasing/claims are prohibited, why it matters, and giving the accepted fix as an approved pattern.
4. Pick "severity" ("HIGH", "MEDIUM", or "LOW") and "type" ("TERMINOLOGY", "LEGAL", "TONE", or "STYLE").
5. Write a concise 1-sentence "change_reason" summarizing what was learned from this accepted correction.`;

        const response = await raceWithAbortAndTimeout(
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  action: { type: Type.STRING },
                  target_rule_id: { type: Type.STRING, nullable: true },
                  title: { type: Type.STRING },
                  definition: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  type: { type: Type.STRING },
                  change_reason: { type: Type.STRING },
                },
                required: ['action', 'title', 'definition', 'severity', 'type', 'change_reason'],
              },
            },
          }),
          request.signal,
          AI_TIMEOUT_MS
        );

        if (request.signal.aborted) {
          return NextResponse.json({ canceled: true }, { status: 499 });
        }

        const parsed = JSON.parse((response.text ?? '{}').trim()) as {
          action?: string;
          target_rule_id?: string | null;
          title?: string;
          definition?: string;
          severity?: string;
          type?: string;
          change_reason?: string;
        };

        const matchedTarget =
          parsed.action === 'UPGRADE_EXISTING' &&
          parsed.target_rule_id &&
          existingRules.some((r) => r.id === parsed.target_rule_id)
            ? parsed.target_rule_id
            : null;

        return NextResponse.json({
          proposal: {
            action: matchedTarget ? 'UPGRADE_EXISTING' : 'CREATE_NEW',
            targetRuleId: matchedTarget,
            title: (parsed.title || fallbackDraft.title).trim().slice(0, 140),
            definition: (parsed.definition || fallbackDraft.definition).trim().slice(0, 1200),
            severity: normalizeSeverity(parsed.severity || fallbackDraft.severity),
            type: normalizeRuleType(parsed.type || fallbackDraft.type),
            changeReason: (parsed.change_reason || fallbackDraft.changeReason)
              .trim()
              .slice(0, 300),
          },
          existingRules,
          aiSynthesized: true,
        });
      } catch (aiErr) {
        if (aiErr instanceof DOMException && aiErr.name === 'AbortError') {
          return NextResponse.json({ canceled: true }, { status: 499 });
        }
        console.error('[Promote Correction] Gemini synthesis fallback:', aiErr);
        return NextResponse.json({
          proposal: fallbackDraft,
          existingRules,
          aiSynthesized: false,
        });
      }
    }

    const customRule = body.customRule || {};
    const title = typeof customRule.title === 'string' ? customRule.title.trim().slice(0, 140) : '';
    const definition =
      typeof customRule.definition === 'string' ? customRule.definition.trim().slice(0, 1500) : '';
    const severity = normalizeSeverity(customRule.severity);
    const type = normalizeRuleType(customRule.type);
    const changeReason =
      typeof customRule.changeReason === 'string' && customRule.changeReason.trim()
        ? customRule.changeReason.trim().slice(0, 300)
        : `Promoted from accepted correction on "${issue.content.title}".`;
    const targetRuleId =
      typeof customRule.targetRuleId === 'string' && customRule.targetRuleId.trim()
        ? customRule.targetRuleId.trim()
        : null;

    if (!title || !definition) {
      return NextResponse.json(
        { error: 'Both rule title and enforcement definition are required.' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      if (targetRuleId) {
        const existing = await tx.rule.findFirst({
          where: { id: targetRuleId, workspaceId: auth.workspaceId },
        });
        if (!existing) {
          throw new Error('Selected target rule not found in your workspace.');
        }

        const nextVersion = Math.max(existing.version, existing.currentVersion) + 1;

        const versionCount = await tx.ruleVersion.count({ where: { ruleId: existing.id } });
        if (versionCount === 0) {
          await tx.ruleVersion.create({
            data: {
              ruleId: existing.id,
              version: existing.version,
              title: existing.title,
              definition: existing.definition,
              severity: existing.severity,
              createdBy: auth.userEmail,
              changeReason: 'Initial baseline rule version',
            },
          });
        }

        const updatedRule = await tx.rule.update({
          where: { id: existing.id },
          data: {
            title,
            definition,
            severity,
            type,
            version: nextVersion,
            currentVersion: nextVersion,
          },
        });

        const versionRecord = await tx.ruleVersion.create({
          data: {
            ruleId: existing.id,
            version: nextVersion,
            title,
            definition,
            severity,
            createdBy: auth.userEmail,
            changeReason,
          },
        });

        await tx.issue.update({
          where: { id: issue.id },
          data: {
            status: 'RULE_CREATED',
            ruleId: existing.id,
          },
        });

        return { rule: updatedRule, versionRecord, upgraded: true };
      }

      const createdRule = await tx.rule.create({
        data: {
          workspaceId: auth.workspaceId,
          title,
          definition,
          severity,
          type,
          version: 1,
          currentVersion: 1,
        },
      });

      const versionRecord = await tx.ruleVersion.create({
        data: {
          ruleId: createdRule.id,
          version: 1,
          title,
          definition,
          severity,
          createdBy: auth.userEmail,
          changeReason,
        },
      });

      await tx.issue.update({
        where: { id: issue.id },
        data: {
          status: 'RULE_CREATED',
          ruleId: createdRule.id,
        },
      });

      return { rule: createdRule, versionRecord, upgraded: false };
    });

    invalidateUserWorkspaceCache(auth.userId);

    return NextResponse.json({
      ok: true,
      upgraded: result.upgraded,
      rule: result.rule,
      versionRecord: result.versionRecord,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return NextResponse.json({ canceled: true }, { status: 499 });
    }
    console.error('[API /api/rules/promote-correction] Error:', err);
    const message =
      err instanceof Error ? err.message : 'Unable to promote correction into a Brand Rule.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
