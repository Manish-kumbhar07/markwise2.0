import Link from 'next/link';
import { Shield, AlertTriangle, ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import { RoleBadge } from '@/components/dashboard/RoleBadge';
import { InviteAcceptClient } from '@/components/invite/InviteAcceptClient';

export const dynamic = 'force-dynamic';

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }> | { token: string };
}) {
  const { token } = await Promise.resolve(params);

  const invite = await prisma.workspaceMember.findUnique({
    where: { inviteToken: token },
    include: {
      workspace: {
        select: { name: true },
      },
    },
  });

  if (!invite || invite.acceptedAt) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--text)] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-center space-y-5 shadow-lg">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold font-serif">Invalid or expired invite</h1>
            <p className="text-sm text-[var(--text-muted)]">
              This invitation link is no longer valid or has already been accepted.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] text-white text-sm font-semibold transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isLoggedIn = Boolean(user?.id);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-center space-y-6 shadow-lg">
        <div className="w-12 h-12 rounded-xl bg-[#2E7D5B] text-white flex items-center justify-center mx-auto">
          <Shield className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold font-serif">
            Join {invite.workspace.name}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            You&apos;ve been invited to collaborate with the following role:
          </p>
          <div className="pt-1 flex justify-center">
            <RoleBadge role={invite.role} size="md" />
          </div>
        </div>

        {isLoggedIn ? (
          <InviteAcceptClient token={token} />
        ) : (
          <Link
            href={`/login?invite=${encodeURIComponent(token)}`}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#2E7D5B] hover:bg-[#256B4C] text-white text-sm font-semibold transition-colors"
          >
            <span>Log in to accept</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
