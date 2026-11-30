'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserPlus,
  Copy,
  Check,
  Trash2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  inviteUser,
  removeMember,
  updateMemberRole,
  type TeamMemberRow,
} from '@/app/actions/team';
import { WORKSPACE_ROLES, roleLabel, type WorkspaceRole } from '@/lib/roles';
import { RoleBadge } from '@/components/dashboard/RoleBadge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface TeamManagementSectionProps {
  members: TeamMemberRow[];
  currentUserRole: WorkspaceRole;
}

const INVITABLE_ROLES: WorkspaceRole[] = [
  'CONTENT_CREATOR',
  'BRAND_REVIEWER',
  'LEGAL_REVIEWER',
  'PUBLISHER',
  'VIEWER',
];

export function TeamManagementSection({
  members: initialMembers,
  currentUserRole,
}: TeamManagementSectionProps) {
  const router = useRouter();
  const [members, setMembers] = useState<TeamMemberRow[]>(initialMembers);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>('CONTENT_CREATOR');
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isOwner = currentUserRole === 'OWNER';

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      setErrorMsg('Could not copy to clipboard.');
    }
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    startTransition(async () => {
      try {
        const result = await inviteUser(inviteEmail, inviteRole);
        setGeneratedLink(result.inviteLink);
        setInviteEmail('');
        router.refresh();
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to invite member.');
      }
    });
  };

  const handleRoleChange = (memberId: string, newRole: string) => {
    setErrorMsg(null);
    startTransition(async () => {
      try {
        await updateMemberRole(memberId, newRole);
        setMembers((prev) =>
          prev.map((m) =>
            m.id === memberId ? { ...m, role: newRole as WorkspaceRole } : m
          )
        );
        router.refresh();
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to update role.');
      }
    });
  };

  const handleRemove = (memberId: string) => {
    setErrorMsg(null);
    startTransition(async () => {
      try {
        await removeMember(memberId);
        setMembers((prev) => prev.filter((m) => m.id !== memberId));
        router.refresh();
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to remove member.');
      }
    });
  };

  return (
    <section
      aria-label="Team Management"
      className="mt-8 bg-[var(--card)] border border-[var(--border)] rounded-lg p-6 shadow-sm space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#58C48F] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--text)] font-serif">
              Team Management
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Manage workspace members, roles, and pending invitations.
            </p>
          </div>
        </div>

        {isOwner && (
          <Button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setGeneratedLink(null);
              setDialogOpen(true);
            }}
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Member</span>
          </Button>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="py-3 pr-4">Name / Email</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 pl-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {members.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 text-center text-[var(--text-muted)]">
                  No workspace members found.
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <tr key={member.id} className="hover:bg-[var(--background)]/50">
                  <td className="py-3.5 pr-4 font-medium text-[var(--text)]">
                    {member.email}
                  </td>
                  <td className="py-3.5 px-4">
                    <RoleBadge role={member.role} size="sm" />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {member.status === 'Active' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                          Active
                        </span>
                      ) : (
                        <>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300">
                            Pending
                          </span>
                          {member.inviteLink && (
                            <button
                              type="button"
                              onClick={() =>
                                void copyToClipboard(member.inviteLink!, member.id)
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[var(--border)] text-xs font-medium text-[var(--text)] hover:bg-[var(--background)] cursor-pointer"
                            >
                              {copiedKey === member.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-500" />
                                  <span>Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy Invite Link</span>
                                </>
                              )}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 pl-4 text-right">
                    {isOwner ? (
                      <div className="inline-flex items-center gap-2">
                        <select
                          aria-label={`Change role for ${member.email}`}
                          value={member.role}
                          disabled={isPending}
                          onChange={(e) => handleRoleChange(member.id, e.target.value)}
                          className="h-8 rounded-md border border-[var(--border)] bg-[var(--card)] px-2 text-xs text-[var(--text)]"
                        >
                          {WORKSPACE_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {roleLabel(r)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label={`Remove ${member.email}`}
                          disabled={isPending}
                          onClick={() => handleRemove(member.id)}
                          className="p-1.5 rounded-md border border-[var(--border)] text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Invite Member Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send an invite link with a workspace role.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleInviteSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="invite-email"
                className="block text-sm font-medium text-[var(--text)]"
              >
                Email
              </label>
              <Input
                id="invite-email"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="reviewer@company.com"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="invite-role"
                className="block text-sm font-medium text-[var(--text)]"
              >
                Role
              </label>
              <select
                id="invite-role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}
                className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--text)]"
              >
                {INVITABLE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {roleLabel(r)}
                  </option>
                ))}
              </select>
            </div>

            {generatedLink && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-2">
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 block">
                  Invite link created
                </span>
                <div className="flex items-center gap-2">
                  <Input readOnly value={generatedLink} className="text-xs font-mono" />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void copyToClipboard(generatedLink, 'dialog')}
                  >
                    {copiedKey === 'dialog' ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-500" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Close
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>Send Invite</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
