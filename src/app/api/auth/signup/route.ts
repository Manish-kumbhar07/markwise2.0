import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from '@/lib/workspace-constants';
import { buildAuthCookieOptions, isCrossSiteIframeContext, isHttpsContext } from '@/utils/supabase/cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from '@/utils/supabase/config';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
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

    console.log('[API /api/auth/signup] Calling supabase.auth.signUp:', {
      email,
      passwordLength: password.length,
      supabaseUrl,
    });

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      const errorMsg = error.message || 'Failed to create account. Please try again.';
      const lower = errorMsg.toLowerCase();
      const errorCode =
        'code' in error && typeof error.code === 'string' ? error.code : undefined;

      if (
        errorCode === 'user_already_exists' ||
        lower.includes('already registered') ||
        lower.includes('already exists')
      ) {
        return NextResponse.json(
          {
            error: 'An account with this email already exists. Please sign in instead.',
            code: 'user_already_exists',
          },
          { status: 409 }
        );
      }

      if (lower.includes('password')) {
        return NextResponse.json(
          {
            error: 'Password must be at least 8 characters and meet Supabase password requirements.',
            code: errorCode || 'weak_password',
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: errorMsg, code: errorCode },
        { status: 400 }
      );
    }

    // Supabase may return a user with empty identities array when email already exists and confirmation is enabled
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return NextResponse.json(
        {
          error: 'An account with this email already exists. Please sign in instead.',
          code: 'user_already_exists',
        },
        { status: 409 }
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
    console.error('[API /api/auth/signup error]:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Account creation failed. Please try again.' },
      { status: 500 }
    );
  }
}
