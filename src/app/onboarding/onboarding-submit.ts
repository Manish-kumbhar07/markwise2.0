export type OnboardingActionResult =
  | {
      success: true;
      destination: '/dashboard' | '/dashboard/review';
      error?: string;
    }
  | {
      success: false;
      destination?: '/dashboard' | '/dashboard/review';
      error?: string;
    };

export interface ExecuteOnboardingStep4Params {
  formData: FormData;
  runAction: (formData: FormData) => Promise<OnboardingActionResult | undefined>;
  onSuccess: (destination: '/dashboard' | '/dashboard/review') => void;
  onError: (message: string) => void;
  onFinally?: () => void;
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
