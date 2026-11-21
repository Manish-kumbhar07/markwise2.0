import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, invalidateUserWorkspaceCache } from '@/lib/workspace';
import { getRulebookPackById } from '@/lib/rulebook-packs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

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

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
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
      select: { id: true, email: true, workspaceId: true },
    });

    if (!dbUser?.workspaceId) {
      return NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
    }

    const limit = checkRateLimit(`install-pack:${dbUser.id}`);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Please wait ${limit.retryAfterSeconds} seconds before installing another rulebook pack.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const packId = typeof body.packId === 'string' ? body.packId.trim() : '';
    const requestedKeys = Array.isArray(body.ruleKeys)
      ? body.ruleKeys.filter((k: unknown): k is string => typeof k === 'string')
      : null;

    const pack = getRulebookPackById(packId);
    if (!pack) {
      return NextResponse.json(
        { error: 'Unknown industry compliance rulebook pack.' },
        { status: 400 }
      );
    }

    const templatesToInstall =
      requestedKeys && requestedKeys.length > 0
        ? pack.rules.filter((r) => requestedKeys.includes(r.key))
        : pack.rules;

    if (templatesToInstall.length === 0) {
      return NextResponse.json(
        { error: 'Select at least one rule from the pack to install.' },
        { status: 400 }
      );
    }

    // Check existing rule titles in workspace to guarantee idempotent installation
    const existingRules = await prisma.rule.findMany({
      where: { workspaceId: dbUser.workspaceId },
      select: { title: true },
    });
    const existingTitleSet = new Set(
      existingRules.map((r) => r.title.trim().toLowerCase())
    );

    const freshTemplates = templatesToInstall.filter(
      (t) => !existingTitleSet.has(t.title.trim().toLowerCase())
    );
    const skippedCount = templatesToInstall.length - freshTemplates.length;

    if (freshTemplates.length === 0) {
      return NextResponse.json({
        ok: true,
        packId: pack.id,
        packName: pack.name,
        installedRules: [],
        skippedCount,
        message: `All selected rules from "${pack.name}" are already active in your workspace.`,
      });
    }

    const createdRules = await prisma.$transaction(async (tx) => {
      const results = [];
      for (const tpl of freshTemplates) {
        const rule = await tx.rule.create({
          data: {
            workspaceId: dbUser.workspaceId!,
            title: tpl.title,
            definition: tpl.definition,
            severity: tpl.severity,
            type: tpl.type,
            version: 1,
            currentVersion: 1,
          },
        });

        const versionRecord = await tx.ruleVersion.create({
          data: {
            ruleId: rule.id,
            version: 1,
            title: tpl.title,
            definition: tpl.definition,
            severity: tpl.severity,
            createdBy: dbUser.email,
            changeReason: `Installed from ${pack.name} (${tpl.citation})`,
          },
        });

        results.push({
          id: rule.id,
          workspaceId: rule.workspaceId,
          title: rule.title,
          severity: rule.severity,
          type: rule.type,
          definition: rule.definition,
          version: rule.version,
          currentVersion: rule.currentVersion,
          createdAt: rule.createdAt.toISOString(),
          versions: [
            {
              id: versionRecord.id,
              version: versionRecord.version,
              title: versionRecord.title,
              definition: versionRecord.definition,
              severity: versionRecord.severity,
              createdAt: versionRecord.createdAt.toISOString(),
              createdBy: versionRecord.createdBy,
              changeReason: versionRecord.changeReason,
            },
          ],
        });
      }
      return results;
    });

    invalidateUserWorkspaceCache(dbUser.id);

    return NextResponse.json({
      ok: true,
      packId: pack.id,
      packName: pack.name,
      installedRules: createdRules,
      skippedCount,
    });
  } catch (err) {
    console.error('[API /api/rules/install-pack] Error:', err);
    return NextResponse.json(
      { error: 'Unable to install compliance rulebook pack. Please try again.' },
      { status: 500 }
    );
  }
}
