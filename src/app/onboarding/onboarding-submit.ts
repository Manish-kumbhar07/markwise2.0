import { buildAuthRequestHeaders } from '@/lib/client-auth';

export type OnboardingActionResult =
  | {
      success: true;
      destination: '/dashboard' | '/dashboard/review';
      error?: string;
      redirectTo?: string;
    }
  | {
      success: false;
      destination?: '/dashboard' | '/dashboard/review';
      error?: string;
      redirectTo?: string;
    };

export interface ExecuteOnboardingStep4Params {
  formData: FormData;
  runAction: (formData: FormData) => Promise<OnboardingActionResult | undefined>;
  onSuccess: (destination: '/dashboard' | '/dashboard/review') => void;
  onError: (message: string) => void;
  onFinally?: () => void;
}

export async function submitOnboardingViaApi(
  payload: {
    companyName: string;
    industry: string;
    ruleMode: 'template' | 'scratch';
    factClaim: string;
    factSource: string;
    destination: '/dashboard' | '/dashboard/review';
    skip?: boolean;
  },
  fetchFn: typeof fetch = fetch
): Promise<OnboardingActionResult> {
  const res = await fetchFn('/api/onboarding/complete', {
    method: 'POST',
    headers: buildAuthRequestHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<OnboardingActionResult>;

  if (res.status === 401 && data.redirectTo) {
    return {
      success: false,
      error: data.error || 'Your session has expired. Please sign in again.',
      redirectTo: data.redirectTo,
    };
  }

  if (!res.ok || !data.success) {
    return {
      success: false,
      error: data.error || 'Unable to finish workspace setup. Please try again.',
    };
  }

  return {
    success: true,
    destination: data.destination === '/dashboard/review' ? '/dashboard/review' : '/dashboard',
  };
}

export async function executeOnboardingStep4({
  formData,
  runAction,
  onSuccess,
  onError,
  onFinally,
}: ExecuteOnboardingStep4Params): Promise<boolean> {
  try {
    const result = await runAction(formData);
    if (!result || !result.success) {
      onError(result?.error || 'Unable to complete onboarding. Please try again.');
      return false;
    }
    onSuccess(result.destination);
    return true;
  } catch (err: unknown) {
    onError(
      err instanceof Error && err.message
        ? err.message
        : 'Unable to complete onboarding. Please try again.'
    );
    return false;
  } finally {
    onFinally?.();
  }
}
