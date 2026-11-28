import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from '@/lib/workspace-constants';
import {
  buildAuthCookieOptions,
  isCrossSiteIframeContext,
  isHttpsContext,
} from '@/utils/supabase/cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from '@/utils/supabase/config';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();
  const authHeader = request.headers.get('authorization') || '';
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';

  if (!supabaseAnonKey) {
    const hasDemoCookie = request.cookies.get(DEMO_SESSION_COOKIE)?.value === '1';
    const hasDemoBearer = bearerToken === 'demo-token';
    return NextResponse.json({
      authenticated: hasDemoCookie,
      cookieAuthenticated: hasDemoCookie,
      bearerAuthenticated: hasDemoBearer,
      user:
        hasDemoCookie || hasDemoBearer
          ? { id: DEMO_USER_ID, email: DEMO_USER_EMAIL }
          : null,
    });
  }

  const isHttps = isHttpsContext(request.headers, request.url);
  const isIframe = isCrossSiteIframeContext(request.headers);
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

  const {
    data: { user: cookieUser },
  } = await supabase.auth.getUser();

  let bearerUser = null;
  if (!cookieUser && bearerToken) {
    const {
      data: { user: tokenUser },
    } = await supabase.auth.getUser(bearerToken);
    bearerUser = tokenUser ?? null;
  }

  const resolvedUser = cookieUser || bearerUser;

  const response = NextResponse.json({
    authenticated: Boolean(cookieUser),
    cookieAuthenticated: Boolean(cookieUser),
    bearerAuthenticated: Boolean(bearerUser),
    user: resolvedUser ? { id: resolvedUser.id, email: resolvedUser.email } : null,
  });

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
