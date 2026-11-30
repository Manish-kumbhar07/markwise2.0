'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { acceptInvite } from '@/app/actions/team';
import { Button } from '@/components/ui/button';

export function InviteAcceptClient({ token }: { token: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<'accepting' | 'accepted' | 'error'>('accepting');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await acceptInvite(token);
        if (!active) return;
        setStatus('accepted');
        router.refresh();
        router.push('/dashboard');
      } catch (err: unknown) {
        if (!active) return;
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : 'Unable to accept invite.');
      }
    })();
    return () => {
      active = false;
    };
  }, [token, router]);

  if (status === 'error') {
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-700 dark:text-red-300 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
        <Button type="button" onClick={() => router.push('/')}>
          Go Home
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 text-sm font-medium text-[var(--text)]">
      {status === 'accepted' ? (
        <>
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <span>Invite accepted! Redirecting to dashboard...</span>
        </>
      ) : (
        <>
          <Loader2 className="w-5 h-5 animate-spin text-[#2E7D5B]" />
          <span>Accepting workspace invitation...</span>
        </>
      )}
    </div>
  );
}
