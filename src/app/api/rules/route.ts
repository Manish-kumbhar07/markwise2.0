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

async function resolveApiWorkspace() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user?.id) {
    return { status: 401 as const, error: 'Authentication required.' };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, workspaceId: true },
  });

  if (!dbUser?.workspaceId) {
    return { status: 404 as const, error: 'Workspace not found.' };
  }

  return { status: 200 as const, workspaceId: dbUser.workspaceId };
}

export async function GET() {
  try {
    const auth = await resolveApiWorkspace();
    if (auth.status !== 200) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const rules = await prisma.rule.findMany({
      where: { workspaceId: auth.workspaceId },
      select: {
        id: true,
        title: true,
        type: true,
        severity: true,
        definition: true,
        version: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(rules);
  } catch (err: unknown) {
    console.error('[API /api/rules GET error]:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch rules' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const auth = await resolveApiWorkspace();
    if (auth.status !== 200) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await request.json().catch(() => ({}));

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const definition = typeof body.definition === 'string' ? body.definition.trim() : '';
    const severity = typeof body.severity === 'string' ? body.severity.toUpperCase() : 'HIGH';
    const type = typeof body.type === 'string' ? body.type.toUpperCase() : 'TERMINOLOGY';

    if (!title || !definition) {
      return NextResponse.json(
        { error: 'Rule title and definition are required.' },
        { status: 400 }
      );
    }

    const cleanSeverity = severity === 'HIGH' ? 'HIGH' : severity === 'LOW' ? 'LOW' : 'MEDIUM';

    const rule = await prisma.rule.create({
      data: {
        workspaceId: auth.workspaceId,
        title: title.slice(0, 140),
        definition: definition.slice(0, 1000),
        severity: cleanSeverity,
        type: type.slice(0, 40),
        version: 1,
        currentVersion: 1,
      },
      select: {
        id: true,
        title: true,
        type: true,
        severity: true,
        definition: true,
        version: true,
        createdAt: true,
      },
    });

    return NextResponse.json(rule, { status: 201 });
  } catch (err: unknown) {
    console.error('[API /api/rules POST error]:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create rule' },
      { status: 500 }
    );
  }
}
