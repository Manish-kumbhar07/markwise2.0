import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { prisma } from '@/lib/prisma';
import {
  buildRedlineTexts,
  computeWordDiff,
  extractFlaggedPhraseFromExplanation,
} from '@/lib/redline';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 30;

function safeParseJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function slugifyFilename(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'draft';
}

export async function GET(
  request: NextRequest,
  context: { params: { contentId: string } }
) {
  try {
    const contentId = context.params?.contentId?.trim();
    if (!contentId || contentId.length > 64) {
      return NextResponse.json({ error: 'Invalid content ID.' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user?.id) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: { workspace: true },
    });

    if (!dbUser?.workspaceId || !dbUser.workspace) {
      return NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
    }

    const [content, activeRules, facts] = await Promise.all([
      prisma.content.findFirst({
        where: { id: contentId, workspaceId: dbUser.workspaceId },
        include: {
          issues: {
            include: {
              rule: {
                select: {
                  id: true,
                  title: true,
                  version: true,
                  type: true,
                  severity: true,
                  definition: true,
                },
              },
            },
            orderBy: { id: 'asc' },
          },
          publishLogs: {
            orderBy: { createdAt: 'desc' },
          },
        },
      }),
      prisma.rule.findMany({
        where: { workspaceId: dbUser.workspaceId },
        select: { id: true, title: true, version: true, severity: true, type: true },
      }),
      prisma.fact.findMany({
        where: { workspaceId: dbUser.workspaceId },
        select: {
          id: true,
          claim: true,
          evidenceSource: true,
          expiryDate: true,
          status: true,
        },
      }),
    ]);

    if (!content) {
      return NextResponse.json(
        { error: 'Content record not found in your workspace.' },
        { status: 404 }
      );
    }

    const snapshotLogs = content.publishLogs.filter((l) => l.status === 'REVIEW_SNAPSHOT');
    const earliestSnapshot = snapshotLogs.length
      ? safeParseJson<{ originalBodyText?: string; scannedAt?: string }>(
          snapshotLogs[snapshotLogs.length - 1].response
        )
      : null;

    const decisionLog = content.publishLogs.find(
      (l) => l.status === 'SIGNED_OFF' || l.status === 'REVISIONS_REQUESTED'
    );
    const signOff = decisionLog
      ? safeParseJson<{
          certificateId?: string;
          integrityHash?: string;
          signedOffBy?: string;
          signedOffAt?: string;
          reviewerNote?: string;
          verdict?: string;
          complianceScore?: number;
        }>(decisionLog.response)
      : null;

    const redline = buildRedlineTexts(
      content.bodyText,
      earliestSnapshot?.originalBodyText,
      content.issues.map((i) => ({
        explanation: i.explanation,
        suggestedFix: i.suggestedFix,
        status: i.status,
      }))
    );

    const diffStats = computeWordDiff(redline.originalText, content.bodyText);

    const openIssues = content.issues.filter(
      (i) => i.status !== 'ACCEPTED' && i.status !== 'RULE_CREATED'
    );
    const acceptedIssues = content.issues.filter(
      (i) => i.status === 'ACCEPTED' || i.status === 'RULE_CREATED'
    );
    let penalty = 0;
    for (const iss of openIssues) {
      if (iss.severity === 'HIGH') penalty += 30;
      else if (iss.severity === 'MEDIUM') penalty += 15;
      else penalty += 5;
    }
    const complianceScore = Math.max(0, Math.min(100, 100 - penalty));

    const timestampIso =
      signOff?.signedOffAt ||
      decisionLog?.createdAt.toISOString() ||
      new Date().toISOString();

    const integrityHash =
      signOff?.integrityHash ||
      crypto
        .createHash('sha256')
        .update(
          JSON.stringify({
            workspaceId: dbUser.workspaceId,
            contentId: content.id,
            title: content.title,
            bodyText: content.bodyText,
            status: content.status,
            signerEmail: signOff?.signedOffBy || dbUser.email,
            timestamp: timestampIso,
            issues: content.issues.map((i) => ({
              id: i.id,
              severity: i.severity,
              status: i.status,
              ruleId: i.ruleId,
            })),
          })
        )
        .digest('hex');

    const certificateId =
      signOff?.certificateId ||
      `MW-CERT-${timestampIso.slice(0, 4)}-${crypto
        .createHash('sha256')
        .update(`${content.id}:${timestampIso}`)
        .digest('hex')
        .slice(0, 8)
        .toUpperCase()}`;

    const now = new Date();
    const auditReport = {
      schemaVersion: 'markwise.compliance-certificate.v1',
      certificateId,
      integrityHashSha256: integrityHash,
      generatedAt: new Date().toISOString(),
      status: content.status,
      verdict:
        content.status === 'APPROVED'
          ? 'VERIFIED_COMPLIANCE_SIGN_OFF'
          : content.status === 'REJECTED'
          ? 'REVISIONS_REQUESTED'
          : 'PRE_APPROVAL_AUDIT_PREVIEW',
      workspace: {
        id: dbUser.workspace.id,
        name: dbUser.workspace.name,
        activeBrandRulesCount: activeRules.length,
        factVaultAnchorsCount: facts.length,
      },
      signOff: {
        reviewerEmail: signOff?.signedOffBy || dbUser.email,
        signedOffAt: signOff?.signedOffAt || null,
        reviewerNote: signOff?.reviewerNote || null,
      },
      document: {
        id: content.id,
        title: content.title,
        complianceScore,
        riskLevel: openIssues.some((i) => i.severity === 'HIGH')
          ? 'HIGH'
          : openIssues.some((i) => i.severity === 'MEDIUM')
          ? 'MEDIUM'
          : 'LOW',
        originalCopy: redline.originalText,
        finalCopy: content.bodyText,
        redlineSummary: {
          hasAppliedChanges: diffStats.hasChanges,
          wordsAdded: diffStats.wordsAdded,
          wordsRemoved: diffStats.wordsRemoved,
          unchangedWords: diffStats.unchangedWords,
        },
      },
      auditTrail: {
        totalIssues: content.issues.length,
        openIssuesCount: openIssues.length,
        resolvedIssuesCount: acceptedIssues.length,
        issues: content.issues.map((iss) => ({
          id: iss.id,
          severity: iss.severity,
          status: iss.status,
          flaggedPhrase: extractFlaggedPhraseFromExplanation(iss.explanation) || null,
          explanation: iss.explanation,
          suggestedFix: iss.suggestedFix,
          aiAssisted: iss.aiAssisted,
          rule: iss.rule
            ? {
                id: iss.rule.id,
                title: iss.rule.title,
                version: `v${iss.rule.version}`,
                type: iss.rule.type,
                severity: iss.rule.severity,
              }
            : null,
        })),
      },
      factVaultSnapshot: facts.map((f) => ({
        id: f.id,
        claim: f.claim,
        evidenceSource: f.evidenceSource,
        expiryDate: f.expiryDate.toISOString().slice(0, 10),
        expired: f.expiryDate < now || f.status !== 'ACTIVE',
      })),
    };

    const isDownload = request.nextUrl.searchParams.get('download') === '1';
    const headers: Record<string, string> = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    };
    if (isDownload) {
      const slug = slugifyFilename(content.title);
      headers['Content-Disposition'] = `attachment; filename="markwise-audit-${slug}.json"`;
    }

    return new NextResponse(JSON.stringify(auditReport, null, 2), {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error('[Certificate Export API] Error:', err);
    return NextResponse.json(
      { error: 'Unable to generate compliance audit report.' },
      { status: 500 }
    );
  }
}
