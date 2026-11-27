import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { buildAuthCookieOptions, isHttpsContext } from '@/utils/supabase/cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from '@/utils/supabase/config';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

  const isHttps = isHttpsContext(request.headers, request.url);

  const cookiesToApply: Array<{
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }> = [];

  if (supabaseAnonKey) {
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
    await supabase.auth.signOut();
  }

  const response = NextResponse.json({ success: true });
  if (!supabaseAnonKey) {
    response.cookies.set(
      DEMO_SESSION_COOKIE,
      '',
      buildAuthCookieOptions({ httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 }, isHttps) as Parameters<
        typeof response.cookies.set
      >[2]
    );
  }
  cookiesToApply.forEach(({ name, value, options }) => {
    response.cookies.set(
      name,
      value,
      buildAuthCookieOptions(options, isHttps) as Parameters<typeof response.cookies.set>[2]
    );
  });

  return response;
}
