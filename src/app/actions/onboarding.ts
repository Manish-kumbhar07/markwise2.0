'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import {
  buildAuthCookieOptions,
  isCrossSiteIframeContext,
  isHttpsContext,
} from '@/utils/supabase/cookie-options';
import { invalidateUserWorkspaceCache } from '@/lib/workspace';
import {
  normalizeOnboardingInput,
  provisionOnboardingWorkspace,
  type OnboardingIndustry,
} from '@/lib/onboarding-service';

export type { OnboardingIndustry };

export async function completeOnboarding(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user?.id) {
    redirect('/login');
  }

  const normalized = normalizeOnboardingInput({
    companyName: formData.get('companyName') as string | null,
    industry: formData.get('industry') as string | null,
    ruleMode: formData.get('ruleMode') as string | null,
    factClaim: formData.get('factClaim') as string | null,
    factSource: formData.get('factSource') as string | null,
    destination: formData.get('destination') as string | null,
    skip: formData.get('skip') === 'true' || formData.get('skip') === '1',
  });

  try {
    await provisionOnboardingWorkspace({
      userId: user.id,
      email: user.email,
      input: normalized,
    });

    try {
      await supabase.auth.updateUser({
        data: {
          onboardingComplete: true,
          onboardingCompanyName: normalized.companyName,
        },
      });
    } catch {
      // Non-fatal if metadata update fails in demo/offline mode
    }

    let headerList: Headers | null = null;
    try {
      headerList = await headers();
    } catch {
      headerList = null;
    }
    const isHttps = isHttpsContext(headerList);
    const isIframe = isCrossSiteIframeContext(headerList);
    const cookieStore = await cookies();
    cookieStore.set(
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
      )
    );

    invalidateUserWorkspaceCache(user.id);
    revalidatePath('/dashboard', 'layout');
    revalidatePath('/dashboard');
    revalidatePath('/onboarding');
    revalidatePath('/dashboard/rules');
    revalidatePath('/dashboard/facts');
    revalidatePath('/dashboard/review');

    return { success: true as const, destination: normalized.destination };
  } catch (err: unknown) {
    console.error('[Onboarding] Failed to complete onboarding:', err);
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Unable to finish workspace setup. Please try again.';
    return { success: false as const, error: message };
  }
}
