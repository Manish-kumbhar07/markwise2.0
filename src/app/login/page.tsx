'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import posthog from 'posthog-js';
import { Shield, Lock, ArrowRight, AlertCircle, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const minPasswordLength = mode === 'signup' ? 8 : 6;

  const getSafeRedirectPath = (): string => {
    if (typeof window === 'undefined') return '/dashboard';
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('redirectTo') || '/dashboard';
    return raw.startsWith('/') && !raw.startsWith('//') ? raw : '/dashboard';
  };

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
    if (loading) return; // Guard against double-submits

    setErrorMessage(null);
    setErrorCode(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!validateForm(cleanEmail, password)) {
      return;
    }

    setLoading(true);

    try {
      const endpoint = mode === 'signin' ? '/api/auth/login' : '/api/auth/signup';
      if (mode === 'signup') {
        console.log('[Auth] Submitting signup request:', {
          email: cleanEmail,
          hasPassword: Boolean(password),
          passwordLength: password.length,
        });
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
        setLoading(false);
        return;
      }

      if (mode === 'signup') {
        posthog.capture('user_signed_up');
      }

      if (payload.session || (mode === 'signin' && payload.user)) {
        const targetPath = getSafeRedirectPath();
        const meRes = await fetch('/api/auth/me', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        const meData = await meRes.json().catch(() => ({ authenticated: false }));

        if (meData.authenticated) {
          window.location.assign(targetPath);
          return;
        }

        setErrorMessage(
          'Signed in successfully, but your browser blocked session cookies inside this embedded preview. Please allow third-party cookies for this preview or open Markwise in a dedicated browser tab.'
        );
        setLoading(false);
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
      setLoading(false);
    }
  };

  const toggleMode = () => {
    if (loading) return;
    setErrorMessage(null);
    setErrorCode(null);
    setSuccessMessage(null);
    setMode((prev) => (prev === 'signin' ? 'signup' : 'signin'));
  };

  return (
    <div className="min-h-screen bg-[#F2F4F4] dark:bg-[#06141B] text-[#06141B] dark:text-[#CCD0CE] flex flex-col justify-center items-center p-4 selection:bg-[#4A5C6A]/25 selection:text-[#06141B] dark:selection:text-[#CCD0CE] font-sans transition-colors">
      {/* Return to Home link */}
      <div className="max-w-md w-full mb-3">
        <button
          type="button"
          onClick={() => router.push('/')}
          disabled={loading}
          className="inline-flex items-center gap-1.5 text-xs text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-[#CCD0CE] transition-colors cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Site</span>
        </button>
      </div>

      <div className="bg-white dark:bg-[#11212D] border border-[#CCD0CE] dark:border-[#253745] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95">
        {/* Brand Shield & Enterprise Badge */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[#11212D] dark:bg-[#06141B] border border-[#253745] text-[#CCD0CE] flex items-center justify-center shadow-xs">
            <Shield className="w-4 h-4" />
          </div>
          <span className="text-xs uppercase tracking-wider font-bold text-[#253745] dark:text-[#9BA8AB]">
            Markwise Authentication
          </span>
        </div>

        <h3 id="login-title" className="text-2xl font-bold text-[#06141B] dark:text-[#CCD0CE] font-serif">
          {mode === 'signin' ? 'Enterprise Sign In' : 'Create Enterprise Account'}
        </h3>
        <p className="mt-1 text-xs text-[#4A5C6A] dark:text-[#9BA8AB]">
          Access your organization&apos;s brand governance rules &amp; approval queues.
        </p>

        {/* Email & Password Authentication Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[#06141B] dark:text-[#CCD0CE] mb-1">
              Work Email Address
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@enterprise.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4]/60 dark:bg-[#06141B] text-xs text-[#06141B] dark:text-[#CCD0CE] placeholder-[#9BA8AB] dark:placeholder-[#4A5C6A] focus:outline-none focus:border-[#253745] dark:focus:border-[#9BA8AB] focus:ring-1 focus:ring-[#253745] dark:focus:ring-[#9BA8AB] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="auth-password" className="block text-xs font-semibold text-[#06141B] dark:text-[#CCD0CE]">
                Password
              </label>
              {mode === 'signup' && (
                <span className="text-[11px] text-[#4A5C6A] dark:text-[#9BA8AB]">Minimum 8 characters</span>
              )}
            </div>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
              disabled={loading}
              minLength={minPasswordLength}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CCD0CE] dark:border-[#253745] bg-[#F2F4F4]/60 dark:bg-[#06141B] text-xs text-[#06141B] dark:text-[#CCD0CE] placeholder-[#9BA8AB] dark:placeholder-[#4A5C6A] focus:outline-none focus:border-[#253745] dark:focus:border-[#9BA8AB] focus:ring-1 focus:ring-[#253745] dark:focus:ring-[#9BA8AB] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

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
                    className="font-semibold text-[#11212D] dark:text-[#CCD0CE] underline cursor-pointer"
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
              className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2 animate-in fade-in duration-150"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <span className="leading-relaxed">{successMessage}</span>
            </div>
          )}

          {/* Submit Button with Spinner & Disabled State */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#11212D] hover:bg-[#253745] dark:bg-[#CCD0CE] dark:text-[#06141B] dark:hover:bg-white disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
          >
            {loading ? (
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
            disabled={loading}
            className="text-xs text-[#253745] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-[#CCD0CE] hover:underline font-medium cursor-pointer disabled:opacity-50"
          >
            {mode === 'signin'
              ? "Don't have an account? Sign up"
              : 'Already have an account? Sign in'}
          </button>
        </div>

        {/* Security / Compliance Footer */}
        <div className="mt-5 pt-4 border-t border-[#CCD0CE] dark:border-[#253745] flex items-center justify-center gap-1.5 text-[11px] text-[#4A5C6A] dark:text-[#9BA8AB]">
          <Lock className="w-3.5 h-3.5 text-[#253745] dark:text-[#9BA8AB]" />
          <span>Encrypted with TLS 1.3 · Designed for SOC 2</span>
        </div>
      </div>
    </div>
  );
}
