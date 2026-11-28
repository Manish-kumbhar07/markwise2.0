import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { buildAuthCookieOptions, isCrossSiteIframeContext, isHttpsContext } from '@/utils/supabase/cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from '@/utils/supabase/config';
import { resolveDemoAuthDecision, sanitizeRedirectPath } from '@/lib/middleware-auth';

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

  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

  // Demo/local mode ONLY when Supabase anon key is not configured
  if (!supabaseAnonKey) {
    const hasDemoCookie = request.cookies.get(DEMO_SESSION_COOKIE)?.value === '1';
    const decision = resolveDemoAuthDecision({
      pathname,
      redirectTo: request.nextUrl.searchParams.get('redirectTo'),
      hasDemoCookie,
    });

    if (decision.action === 'redirect') {
      return NextResponse.redirect(new URL(decision.location, request.nextUrl));
    }

    return NextResponse.next();
  }

  // Production Supabase mode: strict Supabase cookie & session enforcement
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

  const isHttps = isHttpsContext(request.headers, request.url);
  const isIframe = isCrossSiteIframeContext(request.headers);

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
            buildAuthCookieOptions(options, isHttps, isIframe) as Parameters<typeof response.cookies.set>[2]
          )
        );
      },
    },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  const hasValidSession = Boolean(!authError && user?.id);

  if (!hasValidSession && (isDashboardRoute || isOnboardingRoute)) {
    const loginUrl = new URL('/login', request.nextUrl);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (hasValidSession && isLoginRoute) {
    const safeRedirect = sanitizeRedirectPath(request.nextUrl.searchParams.get('redirectTo'));
    const redirectResponse = NextResponse.redirect(new URL(safeRedirect, request.nextUrl));
    response.cookies.getAll().forEach((cookie) => {
      const { name, value, ...cookieOpts } = cookie;
      redirectResponse.cookies.set(
        name,
        value,
        buildAuthCookieOptions(cookieOpts, isHttps, isIframe) as Parameters<
          typeof redirectResponse.cookies.set
        >[2]
      );
    });
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ['/login', '/onboarding', '/onboarding/:path*', '/dashboard', '/dashboard/:path*'],
};
