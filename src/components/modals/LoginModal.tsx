'use client';

import { useState } from 'react';
import { X, Shield, Lock, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const minPasswordLength = mode === 'signup' ? 8 : 6;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setErrorMessage(null);
    setErrorCode(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    if (password.length < minPasswordLength) {
      setErrorMessage(`Password must be at least ${minPasswordLength} characters long.`);
      return;
    }

    setLoading(true);

    try {
      const endpoint = mode === 'signin' ? '/api/auth/login' : '/api/auth/signup';
      if (mode === 'signup') {
        console.log('[Auth Modal] Submitting signup request:', {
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
        setErrorMessage(
          payload.error ||
            (mode === 'signin' ? 'Invalid login credentials' : 'Failed to create account.')
        );
        setErrorCode(typeof payload.code === 'string' ? payload.code : null);
        setLoading(false);
        return;
      }

      if (payload.session || (mode === 'signin' && payload.user)) {
        const meRes = await fetch('/api/auth/me', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        const meData = await meRes.json().catch(() => ({ authenticated: false }));

        if (meData.authenticated) {
          onClose();
          window.location.assign('/dashboard');
          return;
        }

        setErrorMessage(
          'Signed in successfully, but your browser blocked session cookies inside this embedded preview. Please allow third-party cookies or open Markwise in a full tab.'
        );
        setLoading(false);
        return;
      }

      if (mode === 'signup' && payload.user) {
        setSuccessMessage(
          'Account created successfully! Please check your email to confirm your account, or sign in.'
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected authentication error occurred.';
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
    >
      <div className="bg-[#E5E9E9] border border-[#CCD0CE] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#4A5C6A] hover:text-[#06141B] hover:bg-[#CCD0CE]/40 transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[#253745] text-white flex items-center justify-center shadow-xs">
            <Shield className="w-4 h-4" />
          </div>
          <span className="text-xs uppercase tracking-wider font-bold text-[#253745]">
            Markwise Authentication
          </span>
        </div>

        <h3 id="login-title" className="text-2xl font-bold text-[#06141B] font-inter">
          {mode === 'signin' ? 'Enterprise Sign In' : 'Create Enterprise Account'}
        </h3>
        <p className="mt-1 text-xs text-[#4A5C6A]">
          Access your organization&apos;s brand governance rules &amp; approval queues.
        </p>

        {/* Email & Password Authentication Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="modal-email" className="block text-xs font-semibold text-[#06141B] mb-1">
              Work Email Address
            </label>
            <input
              id="modal-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@enterprise.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CCD0CE] bg-white text-xs text-[#06141B] placeholder-[#4A5C6A]/60 focus:outline-none focus:border-[#253745] focus:ring-1 focus:ring-[#253745] transition-colors"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="modal-password" className="block text-xs font-semibold text-[#06141B]">
                Password
              </label>
              {mode === 'signup' && (
                <span className="text-[11px] text-[#4A5C6A]">Minimum 8 characters</span>
              )}
            </div>
            <input
              id="modal-password"
              name="password"
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
              minLength={minPasswordLength}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CCD0CE] bg-white text-xs text-[#06141B] placeholder-[#4A5C6A]/60 focus:outline-none focus:border-[#253745] focus:ring-1 focus:ring-[#253745] transition-colors"
            />
          </div>

          {/* Error Message Display */}
          {errorMessage && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 flex items-start gap-2 animate-in fade-in duration-150"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <div className="space-y-1.5">
                <p>{errorMessage}</p>
                {errorCode === 'user_already_exists' && mode === 'signup' && (
                  <button
                    type="button"
                    onClick={toggleMode}
                    className="font-semibold text-[#253745] underline cursor-pointer"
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
              className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#253745] flex items-start gap-2 animate-in fade-in duration-150"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#253745]" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Submit Button (Forest Green) */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#253745] hover:bg-[#06141B] disabled:opacity-70 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{mode === 'signin' ? 'Signing In...' : 'Signing Up...'}</span>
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
            className="text-xs text-[#253745] hover:underline font-medium cursor-pointer"
          >
            {mode === 'signin'
              ? "Don't have an account? Sign up"
              : 'Already have an account? Sign in'}
          </button>
        </div>

        {/* Security / Compliance Footer */}
        <div className="mt-5 pt-4 border-t border-[#CCD0CE] flex items-center justify-center gap-1.5 text-[11px] text-[#4A5C6A]">
          <Lock className="w-3.5 h-3.5 text-[#253745]" />
          <span>Encrypted with TLS 1.3 · Designed for SOC 2</span>
        </div>
      </div>
    </div>
  );
}
