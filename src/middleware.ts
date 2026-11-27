import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { buildAuthCookieOptions, isHttpsContext } from '@/utils/supabase/cookie-options';
import { getSupabaseConfig } from '@/utils/supabase/config';

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith('sb-') && cookie.name.includes('auth-token'));
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isDashboardRoute = pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  const isOnboardingRoute = pathname === '/onboarding' || pathname.startsWith('/onboarding/');
  const isLoginRoute = pathname === '/login';

  // Fast-path: no Supabase auth cookie present -> skip creating client & network roundtrip (~0.1ms)
  if (!hasSupabaseAuthCookie(request)) {
    if (isDashboardRoute || isOnboardingRoute) {
      const loginUrl = new URL('/login', request.nextUrl);
      loginUrl.searchParams.set('redirectTo', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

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

  // Fast local session read (~1ms) for middleware routing; full server-side verification
  // with Supabase Auth is enforced inside requireUserWorkspace() and every API route.
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const hasValidSession = Boolean(session?.user?.id);
  const onboardingComplete =
    session?.user?.user_metadata?.onboardingComplete === true ||
    request.cookies.get('markwise_onboarding_complete')?.value === '1';

  console.log('[Middleware] onboardingComplete:', onboardingComplete, 'path:', pathname, 'user:', session?.user?.id);

  if (!hasValidSession && (isDashboardRoute || isOnboardingRoute)) {
    const loginUrl = new URL('/login', request.nextUrl);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (hasValidSession && isLoginRoute) {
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
  matcher: ['/login', '/onboarding', '/onboarding/:path*', '/dashboard', '/dashboard/:path*'],
};
