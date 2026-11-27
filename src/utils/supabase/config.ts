const DEFAULT_SUPABASE_URL = 'https://txhwkaesmhntloiwiuzo.supabase.co';

export const DEMO_SESSION_COOKIE = 'markwise_demo_session';

export function getSupabaseConfig(): {
  supabaseUrl: string;
  supabaseAnonKey: string;
} {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL)
    .replace(/^["']|["']$/g, '')
    .trim()
    .replace(/\/+$/, '');

  const supabaseAnonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ''
  )
    .replace(/^["']|["']$/g, '')
    .trim();

  return { supabaseUrl, supabaseAnonKey };
}
