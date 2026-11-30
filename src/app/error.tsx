'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import Link from 'next/link';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[App Error Boundary]:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[var(--background,#F5F9F4)] text-[var(--text,#1F2D27)] flex items-center justify-center p-6">
      <div className="max-w-md w-full p-8 rounded-3xl bg-[var(--card,#FFFFFF)] border border-[var(--border,#CFE4D8)] shadow-xl text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7 stroke-[2]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold tracking-tight font-serif">Something went wrong</h2>
          <p className="text-xs text-[var(--text-muted,#52665D)] leading-relaxed">
            {error.message || 'An unexpected error occurred while loading this view.'}
          </p>
          {error.digest && (
            <p className="text-[11px] font-mono text-[var(--text-muted,#52665D)]">
              Error ID: {error.digest}
            </p>
          )}
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-md transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border,#CFE4D8)] bg-[var(--card,#FFFFFF)] text-xs font-semibold text-[var(--text,#1F2D27)] hover:bg-[var(--background,#F5F9F4)] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
