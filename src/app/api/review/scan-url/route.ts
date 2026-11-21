import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { checkRateLimit } from '@/lib/workspace';
import { scanPublicWebpage } from '@/lib/url-scanner';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 30;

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

    const limit = checkRateLimit(`scan-url:${user.id}`);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit reached. Please wait ${limit.retryAfterSeconds} seconds before scanning another URL.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
    if (!rawUrl || rawUrl.length > 2048) {
      return NextResponse.json(
        { error: 'Please provide a valid webpage URL.' },
        { status: 400 }
      );
    }

    const scanned = await scanPublicWebpage(rawUrl, request.signal);
    return NextResponse.json(scanned);
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return NextResponse.json({ canceled: true }, { status: 499 });
    }
    const message =
      err instanceof Error ? err.message : 'Unable to scan the requested webpage.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
