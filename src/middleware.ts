import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { buildAuthCookieOptions, isHttpsContext } from '@/utils/supabase/cookie-options';
import { getSupabaseConfig } from '@/utils/supabase/config';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

  if (!supabaseAnonKey) {
    return response;
  }

  const isHttps = isHttpsContext(request.headers, request.url);

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(
            name,
            value,
            buildAuthCookieOptions(options, isHttps) as Parameters<typeof response.cookies.set>[2]
          )
        );
      },
    },
  });

  // getUser() validates the token against Supabase auth
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // 1. If user is NOT logged in and tries to access /dashboard or any subroute -> Redirect to /login
  if (!user && (pathname === '/dashboard' || pathname.startsWith('/dashboard/'))) {
    const loginUrl = new URL('/login', request.nextUrl);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. If user IS logged in and tries to access /login -> Redirect to /dashboard
  if (user && pathname === '/login') {
    const rawRedirect = request.nextUrl.searchParams.get('redirectTo') || '/dashboard';
    const safeRedirect =
      rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
        ? rawRedirect
        : '/dashboard';
    return NextResponse.redirect(new URL(safeRedirect, request.nextUrl));
  }

  return response;
}

export const config = {
  matcher: ['/login', '/dashboard', '/dashboard/:path*'],
};
