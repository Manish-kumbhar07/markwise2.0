import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from '@/lib/workspace-constants';
import { consumeAuthHandoffCode, createAuthHandoffCode } from '@/lib/auth-handoff';
import { sanitizeRedirectPath } from '@/lib/middleware-auth';
import {
  buildAuthCookieOptions,
  isCrossSiteIframeContext,
  isHttpsContext,
} from '@/utils/supabase/cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from '@/utils/supabase/config';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      accessToken?: string;
      refreshToken?: string;
      redirectTo?: string;
    };

    const authHeader = request.headers.get('authorization') || '';
    const headerToken = authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.slice(7).trim()
      : '';
    const accessToken =
      headerToken || (typeof body.accessToken === 'string' ? body.accessToken.trim() : '');
    const refreshToken =
      typeof body.refreshToken === 'string' ? body.refreshToken.trim() : '';
    const redirectTo = sanitizeRedirectPath(body.redirectTo);

    const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

    if (!supabaseAnonKey) {
      const hasDemoCookie = request.cookies.get(DEMO_SESSION_COOKIE)?.value === '1';
      if (!hasDemoCookie && accessToken !== 'demo-token') {
        return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
      }

      const handoff = createAuthHandoffCode({
        userId: DEMO_USER_ID,
        email: DEMO_USER_EMAIL,
        accessToken: 'demo-token',
        refreshToken: 'demo-refresh',
        redirectTo,
        isDemo: true,
      });

      return NextResponse.json(
        {
          code: handoff.code,
          handoffPath: `/api/auth/handoff?code=${handoff.code}`,
          redirectTo: handoff.redirectTo,
          expiresInSeconds: 60,
        },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (!accessToken || !refreshToken) {
      return NextResponse.json(
        { error: 'Valid session tokens are required for handoff.' },
        { status: 401 }
      );
    }

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll() {},
      },
    });

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(accessToken);

    if (error || !user?.id) {
      return NextResponse.json(
        { error: 'Invalid or expired authentication session.' },
        { status: 401 }
      );
    }

    const handoff = createAuthHandoffCode({
      userId: user.id,
      email: user.email || `${user.id}@markwise.app`,
      accessToken,
      refreshToken,
      redirectTo,
      isDemo: false,
    });

    return NextResponse.json(
      {
        code: handoff.code,
        handoffPath: `/api/auth/handoff?code=${handoff.code}`,
        redirectTo: handoff.redirectTo,
        expiresInSeconds: 60,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err: unknown) {
    console.error('[API /api/auth/handoff POST error]:', err);
    return NextResponse.json(
      { error: 'Unable to prepare session handoff.' },
      { status: 500 }
    );
  }
}

function redirectWithNoStore(url: URL): NextResponse {
  const response = NextResponse.redirect(url);
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const entry = consumeAuthHandoffCode(code);

  if (!entry) {
    const loginUrl = new URL('/login', request.nextUrl);
    loginUrl.searchParams.set('notice', 'handoff_expired');
    return redirectWithNoStore(loginUrl);
  }

  const isHttps = isHttpsContext(request.headers, request.url);
  const isIframe = isCrossSiteIframeContext(request.headers);
  const targetUrl = new URL(sanitizeRedirectPath(entry.redirectTo), request.nextUrl);

  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

  if (!supabaseAnonKey || entry.isDemo) {
    const response = redirectWithNoStore(targetUrl);
    response.cookies.set(
      DEMO_SESSION_COOKIE,
      '1',
      buildAuthCookieOptions(
        {
          httpOnly: true,
          sameSite: 'lax',
          path: '/',
          maxAge: 60 * 60 * 24 * 7,
        },
        isHttps,
        isIframe
      ) as Parameters<typeof response.cookies.set>[2]
    );
    return response;
  }

  const cookiesToApply: Array<{
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }> = [];

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach((c) => cookiesToApply.push(c));
      },
    },
  });

  const { error } = await supabase.auth.setSession({
    access_token: entry.accessToken,
    refresh_token: entry.refreshToken,
  });

  if (error || cookiesToApply.length === 0) {
    const loginUrl = new URL('/login', request.nextUrl);
    loginUrl.searchParams.set('redirectTo', entry.redirectTo);
    loginUrl.searchParams.set('notice', 'handoff_expired');
    return redirectWithNoStore(loginUrl);
  }

  const response = redirectWithNoStore(targetUrl);

  cookiesToApply.forEach(({ name, value, options }) => {
    response.cookies.set(
      name,
      value,
      buildAuthCookieOptions(options, isHttps, isIframe) as Parameters<
        typeof response.cookies.set
      >[2]
    );
  });

  return response;
}
