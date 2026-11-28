import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from '@/lib/workspace-constants';
import { buildAuthCookieOptions, isCrossSiteIframeContext, isHttpsContext } from '@/utils/supabase/cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from '@/utils/supabase/config';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please enter both your email address and password.' },
        { status: 400 }
      );
    }

    const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

    const isHttps = isHttpsContext(request.headers, request.url);
    const isIframe = isCrossSiteIframeContext(request.headers);

    if (!supabaseAnonKey) {
      const response = NextResponse.json({
        user: { id: DEMO_USER_ID, email: email || DEMO_USER_EMAIL },
        session: { access_token: 'demo-token', refresh_token: 'demo-refresh' },
      });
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

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || 'Invalid login credentials. Please check your email and password.' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      user: data.user,
      session: data.session
        ? {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          }
        : null,
    });

    cookiesToApply.forEach(({ name, value, options }) => {
      response.cookies.set(
        name,
        value,
        buildAuthCookieOptions(options, isHttps, isIframe) as Parameters<typeof response.cookies.set>[2]
      );
    });

    return response;
  } catch (err: unknown) {
    console.error('[API /api/auth/login error]:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Authentication failed. Please try again.' },
      { status: 500 }
    );
  }
}
