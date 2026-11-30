'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import posthog from 'posthog-js';
import {
  Lock,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import {
  buildAuthRequestHeaders,
  getSafeRedirectTarget,
  verifySessionOrPrepareFallback,
  type AuthSessionTokens,
} from '@/lib/client-auth';
import { acceptInvite } from '@/app/actions/team';
import { Login2 } from '@/components/ui/login-2';

interface CookieBlockedFallbackState {
  redirectTo: string;
  handoffPath: string | null;
  email: string | null;
  session: AuthSessionTokens | null;
}

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [retryingCookieCheck, setRetryingCookieCheck] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [cookieFallback, setCookieFallback] = useState<CookieBlockedFallbackState | null>(null);

  const minPasswordLength = mode === 'signup' ? 8 : 6;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('notice') === 'handoff_expired') {
      setErrorMessage(
        'Your new-tab launch link expired or was already used. Please sign in again to continue.'
      );
    }
  }, []);

  const validateForm = (cleanEmail: string, pass: string): boolean => {
    if (!cleanEmail) {
      setErrorMessage('Please enter your work email address.');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address (e.g. name@enterprise.com).');
      return false;
    }

    if (!pass) {
      setErrorMessage('Please enter your password.');
      return false;
    }

    if (pass.length < minPasswordLength) {
      setErrorMessage(`Password must be at least ${minPasswordLength} characters long.`);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || redirecting) return;

    setErrorMessage(null);
    setErrorCode(null);
    setSuccessMessage(null);
    setCookieFallback(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!validateForm(cleanEmail, password)) {
      return;
    }

    setLoading(true);
    let navigating = false;

    try {
      const endpoint = mode === 'signin' ? '/api/auth/login' : '/api/auth/signup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: buildAuthRequestHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'include',
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        const fallbackMsg =
          mode === 'signin'
            ? 'Invalid login credentials. Please check your email and password.'
            : 'Failed to create account. Please try again.';
        setErrorMessage(payload.error || fallbackMsg);
        setErrorCode(typeof payload.code === 'string' ? payload.code : null);
        return;
      }

      if (mode === 'signup') {
        posthog.capture('user_signed_up');
      }

      if (payload.session || (mode === 'signin' && payload.user)) {
        const targetPath = getSafeRedirectTarget();
        const verification = await verifySessionOrPrepareFallback({
          session: payload.session ?? null,
          email: payload.user?.email ?? cleanEmail,
          redirectTo: targetPath,
        });

        if (verification.status === 'authenticated') {
          const inviteToken =
            typeof window !== 'undefined'
              ? new URLSearchParams(window.location.search).get('invite')
              : null;
          if (inviteToken) {
            try {
              await acceptInvite(inviteToken);
            } catch (inviteErr) {
              console.error('[Auth] Failed to accept invite after login:', inviteErr);
            }
            navigating = true;
            setRedirecting(true);
            window.location.assign('/dashboard');
            return;
          }

          navigating = true;
          setRedirecting(true);
          window.location.assign(verification.redirectTo);
          return;
        }

        setCookieFallback({
          redirectTo: verification.redirectTo,
          handoffPath: verification.handoffPath,
          email: verification.email ?? cleanEmail,
          session: payload.session ?? null,
        });
        return;
      }

      if (mode === 'signup' && payload.user) {
        setSuccessMessage(
          'Account created successfully! Please check your email inbox to confirm your account, or sign in.'
        );
      }
    } catch (err: unknown) {
      let message = 'An unexpected authentication error occurred. Please try again.';
      if (err instanceof Error) {
        message = err.message;
      } else if (typeof err === 'object' && err !== null && 'message' in err) {
        message = String((err as { message: unknown }).message);
      }
      setErrorMessage(message);
    } finally {
      if (!navigating) {
        setLoading(false);
      }
    }
  };

  const handleRetryCookieRedirect = async () => {
    if (!cookieFallback || retryingCookieCheck) return;
    setRetryingCookieCheck(true);
    try {
      const verification = await verifySessionOrPrepareFallback({
        session: cookieFallback.session,
        email: cookieFallback.email,
        redirectTo: cookieFallback.redirectTo,
      });

      if (verification.status === 'authenticated') {
        setRedirecting(true);
        window.location.assign(verification.redirectTo);
        return;
      }

      setCookieFallback((prev) =>
        prev
          ? {
              ...prev,
              handoffPath: verification.handoffPath ?? prev.handoffPath,
            }
          : prev
      );
    } finally {
      setRetryingCookieCheck(false);
    }
  };

  const toggleMode = () => {
    if (loading || redirecting) return;
    setErrorMessage(null);
    setErrorCode(null);
    setSuccessMessage(null);
    setCookieFallback(null);
    setMode((prev) => (prev === 'signin' ? 'signup' : 'signin'));
  };

  const alertSlot = (
    <>
      {cookieFallback && (
        <div
          role="alert"
          aria-live="polite"
          className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 text-xs text-amber-950 dark:text-amber-100 space-y-2.5"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1">
              <p className="font-semibold">
                Signed in{cookieFallback.email ? ` as ${cookieFallback.email}` : ''}, but preview cookies are blocked
              </p>
              <p className="text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                Your browser blocked session cookies inside this embedded preview frame. Open your dashboard in a dedicated tab to continue signed in, or enable third-party cookies and retry.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <a
              href={cookieFallback.handoffPath || cookieFallback.redirectTo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] text-white font-semibold transition-colors"
            >
              <span>Open Dashboard in New Tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => void handleRetryCookieRedirect()}
              disabled={retryingCookieCheck}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/60 dark:border-amber-500/40 bg-white/80 dark:bg-[#07130E]/60 hover:bg-white dark:hover:bg-[#07130E] font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${retryingCookieCheck ? 'animate-spin' : ''}`} />
              <span>{retryingCookieCheck ? 'Checking...' : 'Retry Redirect'}</span>
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2 animate-in fade-in duration-150"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <div className="space-y-1.5">
            <p className="leading-relaxed">{errorMessage}</p>
            {errorCode === 'user_already_exists' && mode === 'signup' && (
              <button
                type="button"
                onClick={toggleMode}
                className="font-semibold text-[#2E7D5B] dark:text-[#A7ECC5] underline cursor-pointer"
              >
                Switch to Sign In
              </button>
            )}
          </div>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="p-3 rounded-xl bg-[#E6F1EB] dark:bg-[#143326]/60 border border-[#CFE4D8] dark:border-[#24523E] text-xs text-[#256B4C] dark:text-[#A7ECC5] flex items-start gap-2 animate-in fade-in duration-150"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2E7D5B] dark:text-[#58C48F]" />
          <span className="leading-relaxed">{successMessage}</span>
        </div>
      )}
    </>
  );

  return (
    <Login2
      badgeText="Markwise Authentication"
      title={mode === 'signin' ? 'Enterprise Sign In' : 'Create Enterprise Account'}
      subtitle="Access your organization's brand governance rules & approval queues."
      email={email}
      onEmailChange={setEmail}
      password={password}
      onPasswordChange={setPassword}
      minPasswordLength={minPasswordLength}
      passwordAutoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
      passwordHint={mode === 'signup' ? 'Minimum 8 characters' : undefined}
      disabled={loading || redirecting}
      isLoading={loading || redirecting}
      submitLabel={mode === 'signin' ? 'Sign In' : 'Sign Up'}
      loadingLabel={
        redirecting
          ? 'Redirecting to Dashboard...'
          : mode === 'signin'
            ? 'Signing In...'
            : 'Creating Account...'
      }
      onSubmit={handleSubmit}
      showGoogleAuth={false}
      topSlot={
        <button
          type="button"
          onClick={() => router.push('/')}
          disabled={loading || redirecting}
          className="inline-flex items-center gap-1.5 text-xs text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] transition-colors cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Site</span>
        </button>
      }
      alertSlot={alertSlot}
      secondaryActionSlot={
        <button
          type="button"
          onClick={toggleMode}
          disabled={loading || redirecting}
          className="text-xs text-[#256B4C] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] hover:underline font-medium cursor-pointer disabled:opacity-50"
        >
          {mode === 'signin'
            ? "Don't have an account? Sign up"
            : 'Already have an account? Sign in'}
        </button>
      }
      footerSlot={
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#52665D] dark:text-[#94ABA0]">
          <Lock className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F]" />
          <span>Encrypted with TLS 1.3 · Designed for SOC 2</span>
        </div>
      }
    />
  );
}
