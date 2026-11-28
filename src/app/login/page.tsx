'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import posthog from 'posthog-js';
import {
  Shield,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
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

  return (
    <div className="min-h-screen bg-[#F5F9F4] dark:bg-[#07130E] text-[#1F2D27] dark:text-[#ECF4EF] flex flex-col justify-center items-center p-4 selection:bg-[#2E7D5B]/20 selection:text-[#1F2D27] dark:selection:bg-[#58C48F]/30 dark:selection:text-[#ECF4EF] font-sans transition-colors">
      {/* Return to Home link */}
      <div className="max-w-md w-full mb-3">
        <button
          type="button"
          onClick={() => router.push('/')}
          disabled={loading || redirecting}
          className="inline-flex items-center gap-1.5 text-xs text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] transition-colors cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Site</span>
        </button>
      </div>

      <div className="bg-white dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95">
        {/* Brand Shield & Enterprise Badge */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white dark:text-[#ECF4EF] flex items-center justify-center shadow-xs">
            <Shield className="w-4 h-4" />
          </div>
          <span className="text-xs uppercase tracking-wider font-bold text-[#256B4C] dark:text-[#A7ECC5]">
            Markwise Authentication
          </span>
        </div>

        <h3 id="login-title" className="text-2xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
          {mode === 'signin' ? 'Enterprise Sign In' : 'Create Enterprise Account'}
        </h3>
        <p className="mt-1 text-xs text-[#52665D] dark:text-[#94ABA0]">
          Access your organization&apos;s brand governance rules &amp; approval queues.
        </p>

        {/* Email & Password Authentication Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] mb-1">
              Work Email Address
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={loading || redirecting}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@enterprise.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E] text-xs text-[#1F2D27] dark:text-[#ECF4EF] placeholder-[#52665D]/60 dark:placeholder-[#94ABA0]/50 focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#58C48F] focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="auth-password" className="block text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF]">
                Password
              </label>
              {mode === 'signup' && (
                <span className="text-[11px] text-[#52665D] dark:text-[#94ABA0]">Minimum 8 characters</span>
              )}
            </div>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
              disabled={loading || redirecting}
              minLength={minPasswordLength}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4]/80 dark:bg-[#07130E] text-xs text-[#1F2D27] dark:text-[#ECF4EF] placeholder-[#52665D]/60 dark:placeholder-[#94ABA0]/50 focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#58C48F] focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          {/* Embedded Preview Cookie Blocking Fallback Banner */}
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

          {/* Error Message Display in Red Banner */}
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

          {/* Success / Confirmation Message Display */}
          {successMessage && (
            <div
              role="status"
              className="p-3 rounded-xl bg-[#E6F1EB] dark:bg-[#143326]/60 border border-[#CFE4D8] dark:border-[#24523E] text-xs text-[#256B4C] dark:text-[#A7ECC5] flex items-start gap-2 animate-in fade-in duration-150"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2E7D5B] dark:text-[#58C48F]" />
              <span className="leading-relaxed">{successMessage}</span>
            </div>
          )}

          {/* Submit Button with Spinner & Disabled State */}
          <button
            type="submit"
            disabled={loading || redirecting}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
          >
            {redirecting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Redirecting to Dashboard...</span>
              </>
            ) : loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{mode === 'signin' ? 'Signing In...' : 'Creating Account...'}</span>
              </>
            ) : (
              <>
                <span>{mode === 'signin' ? 'Sign In' : 'Sign Up'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Toggle between Sign In and Sign Up */}
        <div className="mt-4 text-center">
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
        </div>

        {/* Security / Compliance Footer */}
        <div className="mt-5 pt-4 border-t border-[#CFE4D8] dark:border-[#1E382D] flex items-center justify-center gap-1.5 text-[11px] text-[#52665D] dark:text-[#94ABA0]">
          <Lock className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#58C48F]" />
          <span>Encrypted with TLS 1.3 · Designed for SOC 2</span>
        </div>
      </div>
    </div>
  );
}
