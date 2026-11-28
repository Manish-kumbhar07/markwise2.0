import { createClient } from '@/utils/supabase/client';
import { sanitizeRedirectPath } from '@/lib/middleware-auth';

export interface AuthSessionTokens {
  access_token?: string;
  refresh_token?: string;
}

export type PostAuthVerificationResult =
  | {
      status: 'authenticated';
      redirectTo: string;
    }
  | {
      status: 'cookies_blocked';
      redirectTo: string;
      handoffPath: string | null;
      bearerVerified: boolean;
      email: string | null;
    };

export function isEmbeddedPreview(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function getSafeRedirectTarget(search?: string): string {
  if (typeof window === 'undefined' && search === undefined) {
    return '/dashboard';
  }
  const rawSearch = search ?? window.location.search;
  const params = new URLSearchParams(rawSearch);
  return sanitizeRedirectPath(params.get('redirectTo'));
}

export function buildAuthRequestHeaders(
  extraHeaders: Record<string, string> = {}
): Record<string, string> {
  return {
    ...extraHeaders,
    'x-markwise-embedded': isEmbeddedPreview() ? '1' : '0',
  };
}

export async function verifySessionOrPrepareFallback(params: {
  session?: AuthSessionTokens | null;
  email?: string | null;
  redirectTo?: string | null;
  fetchFn?: typeof fetch;
}): Promise<PostAuthVerificationResult> {
  const fetchImpl = params.fetchFn ?? fetch;
  const targetPath = sanitizeRedirectPath(params.redirectTo);
  const accessToken = params.session?.access_token?.trim() || '';
  const refreshToken = params.session?.refresh_token?.trim() || '';

  const checkCookieSession = async (withBearer: boolean) => {
    const headers = buildAuthRequestHeaders(
      withBearer && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
    );
    const res = await fetchImpl('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers,
    });
    const data = (await res.json().catch(() => ({}))) as {
      authenticated?: boolean;
      cookieAuthenticated?: boolean;
      bearerAuthenticated?: boolean;
      user?: { email?: string | null } | null;
    };
    return data;
  };

  // 1. Verify cookie-backed session created by /api/auth/login or /api/auth/signup
  let meData = await checkCookieSession(false);
  if (meData.authenticated) {
    return { status: 'authenticated', redirectTo: targetPath };
  }

  // 2. Fallback attempt: sync session via browser Supabase client (partitioned SameSite=None in iframes)
  if (accessToken && refreshToken && accessToken !== 'demo-token') {
    try {
      const supabase = createClient();
      await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      meData = await checkCookieSession(false);
      if (meData.authenticated) {
        return { status: 'authenticated', redirectTo: targetPath };
      }
    } catch {
      // Browser storage/cookies restricted; proceed to bearer + handoff fallback
    }
  }

  // 3. Verify bearer session and prepare single-use tab handoff link
  const bearerCheck = accessToken ? await checkCookieSession(true) : meData;
  let handoffPath: string | null = null;

  if (accessToken) {
    try {
      const handoffRes = await fetchImpl('/api/auth/handoff', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthRequestHeaders({
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        }),
        body: JSON.stringify({
          accessToken,
          refreshToken,
          redirectTo: targetPath,
        }),
      });
      if (handoffRes.ok) {
        const handoffJson = (await handoffRes.json().catch(() => ({}))) as {
          handoffPath?: string;
        };
        if (typeof handoffJson.handoffPath === 'string') {
          handoffPath = handoffJson.handoffPath;
        }
      }
    } catch {
      handoffPath = null;
    }
  }

  return {
    status: 'cookies_blocked',
    redirectTo: targetPath,
    handoffPath,
    bearerVerified: Boolean(bearerCheck.bearerAuthenticated),
    email: bearerCheck.user?.email ?? params.email ?? null,
  };
}
