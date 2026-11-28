import { createServerClient } from '@supabase/ssr';
import { cookies, headers } from 'next/headers';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from '../../lib/workspace-constants';
import { buildAuthCookieOptions, isCrossSiteIframeContext, isHttpsContext } from './cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from './config';

export async function createClient() {
  const cookieStore = await cookies();
  let headerList: Headers | null = null;
  try {
    headerList = await headers();
  } catch {
    headerList = null;
  }
  const isHttps = isHttpsContext(headerList);
  const isIframe = isCrossSiteIframeContext(headerList);

  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

  if (!supabaseAnonKey) {
    const hasDemoSession = cookieStore.get(DEMO_SESSION_COOKIE)?.value === '1';
    const demoUser = hasDemoSession
      ? {
          id: DEMO_USER_ID,
          email: DEMO_USER_EMAIL,
          app_metadata: {},
          user_metadata: { name: 'Markwise Demo' },
          aud: 'authenticated',
          created_at: new Date().toISOString(),
        }
      : null;
    return {
      auth: {
        getUser: async () => ({ data: { user: demoUser }, error: null }),
        getSession: async () => ({
          data: {
            session: demoUser ? { access_token: 'demo-token', user: demoUser } : null,
          },
          error: null,
        }),
        updateUser: async () => ({ data: { user: demoUser }, error: null }),
        signOut: async () => ({ error: null }),
      },
    } as unknown as ReturnType<typeof createServerClient>;
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, buildAuthCookieOptions(options, isHttps, isIframe))
          );
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing user sessions.
        }
      },
    },
  });
}
