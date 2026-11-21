import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { prisma } from '@/lib/prisma';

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

async function resolveWorkspaceId(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user?.id) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { workspaceId: true },
  });
  return dbUser?.workspaceId ?? null;
}

// GET /api/review/draft?contentId=... — load a draft without blocking Server Action queue
export async function GET(request: NextRequest) {
  try {
    const workspaceId = await resolveWorkspaceId();
    if (!workspaceId) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const contentId = request.nextUrl.searchParams.get('contentId')?.trim();
    if (!contentId) {
      return NextResponse.json({ error: 'contentId is required.' }, { status: 400 });
    }

    const content = await prisma.content.findFirst({
      where: { id: contentId, workspaceId },
      include: { issues: { include: { rule: true }, orderBy: { id: 'asc' } } },
    });

    if (!content) {
      return NextResponse.json({ error: 'Draft not found.' }, { status: 404 });
    }

    return NextResponse.json({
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
    });
  } catch (err) {
    console.error('[API GET /api/review/draft] Error:', err);
    return NextResponse.json({ error: 'Failed to load draft.' }, { status: 500 });
  }
}

// POST /api/review/draft — create or update draft copy cleanly
export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const workspaceId = await resolveWorkspaceId();
    if (!workspaceId) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const contentId = typeof body.contentId === 'string' ? body.contentId.trim() : '';
    const title = (typeof body.title === 'string' ? body.title.trim() : '') || 'Untitled Draft';
    const bodyText = typeof body.bodyText === 'string' ? body.bodyText : '';

    if (bodyText.length > 5000) {
      return NextResponse.json(
        { error: 'Draft payload exceeds maximum allowed size of 5,000 characters.' },
        { status: 400 }
      );
    }

    if (contentId) {
      const existing = await prisma.content.findFirst({
        where: { id: contentId, workspaceId },
      });
      if (!existing) {
        return NextResponse.json({ error: 'Draft not found or unauthorized.' }, { status: 404 });
      }
      const updated = await prisma.content.update({
        where: { id: contentId },
        data: {
          title: title.slice(0, 180),
          bodyText,
          status: 'DRAFT',
        },
      });
      return NextResponse.json({
        id: updated.id,
        title: updated.title,
        bodyText: updated.bodyText,
        status: updated.status,
      });
    }

    const created = await prisma.content.create({
      data: {
        workspaceId,
        title: title.slice(0, 180),
        bodyText,
        status: 'DRAFT',
      },
    });

    return NextResponse.json({
      id: created.id,
      title: created.title,
      bodyText: created.bodyText,
      status: created.status,
    });
  } catch (err) {
    console.error('[API POST /api/review/draft] Error:', err);
    return NextResponse.json({ error: 'Failed to save draft.' }, { status: 500 });
  }
}

// PATCH /api/review/draft — accept a suggested fix and persist updated draft text
export async function PATCH(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const workspaceId = await resolveWorkspaceId();
    if (!workspaceId) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const issueId = typeof body.issueId === 'string' ? body.issueId.trim() : '';
    const newText = typeof body.newText === 'string' ? body.newText : '';

    if (!issueId) {
      return NextResponse.json({ error: 'issueId is required.' }, { status: 400 });
    }
    if (newText.length > 5000) {
      return NextResponse.json({ error: 'Updated draft exceeds 5,000 characters.' }, { status: 400 });
    }

    const issue = await prisma.issue.findUnique({
      where: { id: issueId },
      include: { content: true },
    });

    if (!issue || !issue.content || issue.content.workspaceId !== workspaceId) {
      return NextResponse.json({ error: 'Issue not found or unauthorized.' }, { status: 404 });
    }

    await prisma.$transaction([
      ...(newText
        ? [
            prisma.content.update({
              where: { id: issue.contentId },
              data: { bodyText: newText },
            }),
          ]
        : []),
      prisma.issue.update({
        where: { id: issueId },
        data: { status: 'ACCEPTED' },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[API PATCH /api/review/draft] Error:', err);
    return NextResponse.json({ error: 'Failed to apply fix.' }, { status: 500 });
  }
}
