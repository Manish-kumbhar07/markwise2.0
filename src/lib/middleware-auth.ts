export interface DemoAuthDecisionInput {
  pathname: string;
  redirectTo?: string | null;
  hasDemoCookie: boolean;
}

export type DemoAuthDecision =
  | { action: 'next' }
  | { action: 'redirect'; location: string };

export function sanitizeRedirectPath(rawRedirect?: string | null): string {
  if (!rawRedirect) return '/dashboard';
  const trimmed = rawRedirect.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return '/dashboard';
  }
  if (trimmed === '/login' || trimmed.startsWith('/login?') || trimmed.startsWith('/login/')) {
    return '/dashboard';
  }
  return trimmed;
}

export function resolveDemoAuthDecision({
  pathname,
  redirectTo,
  hasDemoCookie,
}: DemoAuthDecisionInput): DemoAuthDecision {
  const isDashboardRoute = pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  const isOnboardingRoute = pathname === '/onboarding' || pathname.startsWith('/onboarding/');
  const isLoginRoute = pathname === '/login';

  if (!hasDemoCookie && (isDashboardRoute || isOnboardingRoute)) {
    return {
      action: 'redirect',
      location: `/login?redirectTo=${encodeURIComponent(pathname)}`,
    };
  }

  if (hasDemoCookie && isLoginRoute) {
    return {
      action: 'redirect',
      location: sanitizeRedirectPath(redirectTo),
    };
  }

  return { action: 'next' };
}
