import { createBrowserClient } from '@supabase/ssr';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from '../../lib/workspace-constants';
import { getSupabaseConfig } from './config';

export function createClient() {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();

  if (!supabaseAnonKey) {
    const demoUser = {
      id: DEMO_USER_ID,
      email: DEMO_USER_EMAIL,
      app_metadata: {},
      user_metadata: { name: 'Markwise Demo' },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    };
    return {
      auth: {
        getUser: async () => ({ data: { user: demoUser }, error: null }),
        getSession: async () => ({
          data: { session: { access_token: 'demo-token', user: demoUser } },
          error: null,
        }),
        setSession: async () => ({
          data: { session: { access_token: 'demo-token', user: demoUser }, user: demoUser },
          error: null,
        }),
        signInWithPassword: async ({ email }: { email: string; password: string }) => ({
          data: {
            user: { ...demoUser, email: email || DEMO_USER_EMAIL },
            session: { access_token: 'demo-token', user: { ...demoUser, email: email || DEMO_USER_EMAIL } },
          },
          error: null,
        }),
        signUp: async ({ email }: { email: string; password: string }) => ({
          data: {
            user: { ...demoUser, email: email || DEMO_USER_EMAIL },
            session: { access_token: 'demo-token', user: { ...demoUser, email: email || DEMO_USER_EMAIL } },
          },
          error: null,
        }),
        signOut: async () => ({ error: null }),
        onAuthStateChange: () => ({
          data: { subscription: { unsubscribe: () => {} } },
        }),
      },
    } as unknown as ReturnType<typeof createBrowserClient>;
  }

  const isHttps =
    typeof window !== 'undefined' && window.location.protocol === 'https:';

  return createBrowserClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions: isHttps
      ? {
          path: '/',
          sameSite: 'none',
          secure: true,
        }
      : {
          path: '/',
          sameSite: 'lax',
          secure: false,
        },
  });
}

export const supabase = createClient();
