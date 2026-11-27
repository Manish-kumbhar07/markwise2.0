import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from '@/lib/workspace-constants';
import { buildAuthCookieOptions, isHttpsContext } from '@/utils/supabase/cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from '@/utils/supabase/config';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

  if (!supabaseAnonKey) {
    const hasDemoSession = request.cookies.get(DEMO_SESSION_COOKIE)?.value === '1';
    return NextResponse.json({
      authenticated: hasDemoSession,
      user: hasDemoSession ? { id: DEMO_USER_ID, email: DEMO_USER_EMAIL } : null,
    });
  }

  const isHttps = isHttpsContext(request.headers, request.url);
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
    data: { user },
  } = await supabase.auth.getUser();

  const response = NextResponse.json({
    authenticated: Boolean(user),
    user: user ? { id: user.id, email: user.email } : null,
  });

  cookiesToApply.forEach(({ name, value, options }) => {
    response.cookies.set(
      name,
      value,
      buildAuthCookieOptions(options, isHttps) as Parameters<typeof response.cookies.set>[2]
    );
  });

  return response;
}
