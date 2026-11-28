import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createServerClient } from '@supabase/ssr';
import {
  buildAuthCookieOptions,
  isCrossSiteIframeContext,
  isHttpsContext,
} from '@/utils/supabase/cookie-options';
import { DEMO_SESSION_COOKIE, getSupabaseConfig } from '@/utils/supabase/config';
import { DEMO_USER_EMAIL, DEMO_USER_ID } from '@/lib/workspace-constants';
import { invalidateUserWorkspaceCache } from '@/lib/workspace';
import {
  normalizeOnboardingInput,
  provisionOnboardingWorkspace,
  type OnboardingPayloadInput,
} from '@/lib/onboarding-service';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

async function parseRequestBody(request: NextRequest): Promise<OnboardingPayloadInput> {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const json = await request.json().catch(() => ({}));
    return (json && typeof json === 'object' ? json : {}) as OnboardingPayloadInput;
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) return {};

  return {
    companyName: (formData.get('companyName') as string | null) ?? undefined,
    industry: (formData.get('industry') as string | null) ?? undefined,
    ruleMode: (formData.get('ruleMode') as string | null) ?? undefined,
    factClaim: (formData.get('factClaim') as string | null) ?? undefined,
    factSource: (formData.get('factSource') as string | null) ?? undefined,
    destination: (formData.get('destination') as string | null) ?? undefined,
    skip: formData.get('skip') === 'true' || formData.get('skip') === '1',
  };
}

export async function POST(request: NextRequest) {
  try {
    const { supabaseUrl, supabaseAnonKey } = getSupabaseConfig();
    const isHttps = isHttpsContext(request.headers, request.url);
    const isIframe = isCrossSiteIframeContext(request.headers);

    const cookiesToApply: Array<{
      name: string;
      value: string;
      options?: Record<string, unknown>;
    }> = [];

    let userId: string | null = null;
    let userEmail: string | null = null;
    let supabaseClient: ReturnType<typeof createServerClient> | null = null;

    if (!supabaseAnonKey) {
      const hasDemoSession = request.cookies.get(DEMO_SESSION_COOKIE)?.value === '1';
      if (hasDemoSession) {
        userId = DEMO_USER_ID;
        userEmail = DEMO_USER_EMAIL;
      }
    } else {
      supabaseClient = createServerClient(supabaseUrl, supabaseAnonKey, {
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
        error,
      } = await supabaseClient.auth.getUser();

      if (!error && user?.id) {
        userId = user.id;
        userEmail = user.email ?? null;
      }
    }

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Your session has expired. Please sign in again.',
          redirectTo: '/login',
        },
        { status: 401 }
      );
    }

    const rawInput = await parseRequestBody(request);
    const normalized = normalizeOnboardingInput(rawInput);

    await provisionOnboardingWorkspace({
      userId,
      email: userEmail,
      input: normalized,
    });

    if (supabaseClient) {
      try {
        await supabaseClient.auth.updateUser({
          data: {
            onboardingComplete: true,
            onboardingCompanyName: normalized.companyName,
          },
        });
      } catch {
        // Non-fatal if metadata update fails transiently
      }
    }

    invalidateUserWorkspaceCache(userId);
    revalidatePath('/dashboard', 'layout');
    revalidatePath('/dashboard');
    revalidatePath('/onboarding');
    revalidatePath('/dashboard/rules');
    revalidatePath('/dashboard/facts');
    revalidatePath('/dashboard/review');

    const response = NextResponse.json({
      success: true,
      destination: normalized.destination,
    });

    cookiesToApply.forEach(({ name, value, options }) => {
      response.cookies.set(
        name,
        value,
        buildAuthCookieOptions(options, isHttps, isIframe) as Parameters<
          typeof response.cookies.set
        >[2]
      );
    });

    response.cookies.set(
      'markwise_onboarding_complete',
      '1',
      buildAuthCookieOptions(
        {
          httpOnly: true,
          path: '/',
          maxAge: 60 * 60 * 24 * 365,
          sameSite: 'lax',
        },
        isHttps,
        isIframe
      ) as Parameters<typeof response.cookies.set>[2]
    );

    return response;
  } catch (err: unknown) {
    console.error('[API /api/onboarding/complete error]:', err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error && err.message
            ? err.message
            : 'Unable to finish workspace setup. Please try again.',
      },
      { status: 500 }
    );
  }
}
