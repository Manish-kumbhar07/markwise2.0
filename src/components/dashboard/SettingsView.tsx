'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  Shield,
  Globe,
  Sliders,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Check,
  Sun,
  Moon,
  Monitor,
  Trash2,
  LogOut,
  Loader2,
  Mail,
  BookOpen,
  Database,
  FileText,
  X,
  CreditCard,
} from 'lucide-react';
import {
  updateWorkspaceSettings,
  createWorkspace,
  switchWorkspace,
  clearWorkspaceData,
  type WorkspaceItem,
} from '@/app/actions/workspace';

export interface ActiveWorkspaceSettings {
  id: string;
  name: string;
  websiteUrl: string;
  rulesCount: number;
  factsCount: number;
  contentsCount: number;
}

interface SettingsViewProps {
  initialWorkspace: ActiveWorkspaceSettings;
  initialWorkspaces: WorkspaceItem[];
  userEmail: string;
}

type StrictnessLevel = 'STRICT' | 'BALANCED' | 'ADVISORY';

interface GovernancePreferences {
  strictness: StrictnessLevel;
  defaultChannel: string;
  requireApproval: boolean;
  expiryAlerts: boolean;
  autoSaveDrafts: boolean;
}

const DEFAULT_PREFS: GovernancePreferences = {
  strictness: 'BALANCED',
  defaultChannel: 'Website & Landing Pages',
  requireApproval: true,
  expiryAlerts: true,
  autoSaveDrafts: true,
};

const CHANNEL_OPTIONS = [
  'Website & Landing Pages',
  'Product & Pricing Copy',
  'Blog & Editorial',
  'Marketing Campaigns',
  'Legal & Trust Pages',
];

export function SettingsView({
  initialWorkspace,
  initialWorkspaces,
  userEmail,
}: SettingsViewProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Brand & Website Profile state
  const [workspaceName, setWorkspaceName] = useState(initialWorkspace.name);
  const [websiteUrl, setWebsiteUrl] = useState(initialWorkspace.websiteUrl);
  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>(initialWorkspaces);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');

  // Governance preferences (workspace-scoped localStorage)
  const [prefs, setPrefs] = useState<GovernancePreferences>(DEFAULT_PREFS);
  const [prefsSavedNotice, setPrefsSavedNotice] = useState(false);

  // UI feedback states
  const [isSavingProfile, startSavingProfile] = useTransition();
  const [isWorkspaceAction, startWorkspaceAction] = useTransition();
  const [isClearingData, startClearingData] = useTransition();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmClearScope, setConfirmClearScope] = useState<'drafts' | 'all' | null>(null);

  const prefsStorageKey = `markwise_governance_prefs_${initialWorkspace.id}`;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setWorkspaceName(initialWorkspace.name);
    setWebsiteUrl(initialWorkspace.websiteUrl);
    setWorkspaces(initialWorkspaces);
  }, [initialWorkspace, initialWorkspaces]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(prefsStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GovernancePreferences>;
        setPrefs({
          strictness: parsed.strictness || DEFAULT_PREFS.strictness,
          defaultChannel: parsed.defaultChannel || DEFAULT_PREFS.defaultChannel,
          requireApproval:
            typeof parsed.requireApproval === 'boolean'
              ? parsed.requireApproval
              : DEFAULT_PREFS.requireApproval,
          expiryAlerts:
            typeof parsed.expiryAlerts === 'boolean'
              ? parsed.expiryAlerts
              : DEFAULT_PREFS.expiryAlerts,
          autoSaveDrafts:
            typeof parsed.autoSaveDrafts === 'boolean'
              ? parsed.autoSaveDrafts
              : DEFAULT_PREFS.autoSaveDrafts,
        });
      } else {
        setPrefs(DEFAULT_PREFS);
      }
    } catch {
      setPrefs(DEFAULT_PREFS);
    }
  }, [prefsStorageKey]);

  const showBanner = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
    setTimeout(() => {
      setBanner((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const updatePref = <K extends keyof GovernancePreferences>(
    key: K,
    value: GovernancePreferences[K]
  ) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(prefsStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setPrefsSavedNotice(true);
    setTimeout(() => setPrefsSavedNotice(false), 1800);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);

    startSavingProfile(async () => {
      try {
        const updated = await updateWorkspaceSettings({
          name: workspaceName,
          websiteUrl,
        });
        setWorkspaceName(updated.name);
        setWebsiteUrl(updated.websiteUrl);
        setWorkspaces((prev) =>
          prev.map((ws) =>
            ws.id === updated.id
              ? { ...ws, name: updated.name, websiteUrl: updated.websiteUrl }
              : ws
          )
        );
        showBanner('success', 'Website and workspace settings saved.');
        router.refresh();
      } catch (err: unknown) {
        showBanner(
          'error',
          err instanceof Error ? err.message : 'Failed to save workspace settings.'
        );
      }
    });
  };

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim()) return;

    startWorkspaceAction(async () => {
      try {
        const created = await createWorkspace({ name: newWorkspaceName.trim() });
        setNewWorkspaceName('');
        setWorkspaces((prev) => [
          ...prev.map((w) => ({ ...w, isCurrent: false })),
          created,
        ]);
        showBanner('success', `Created and switched to "${created.name}".`);
        router.refresh();
      } catch (err: unknown) {
        showBanner(
          'error',
          err instanceof Error ? err.message : 'Could not create workspace.'
        );
      }
    });
  };

  const handleSwitchWorkspace = (targetId: string) => {
    if (targetId === initialWorkspace.id) return;

    startWorkspaceAction(async () => {
      try {
        await switchWorkspace(targetId);
        showBanner('success', 'Switched active workspace.');
        router.refresh();
      } catch (err: unknown) {
        showBanner(
          'error',
          err instanceof Error ? err.message : 'Could not switch workspace.'
        );
      }
    });
  };

  const handleConfirmClear = () => {
    if (!confirmClearScope) return;
    const scope = confirmClearScope;

    startClearingData(async () => {
      try {
        await clearWorkspaceData(scope);
        setConfirmClearScope(null);
        showBanner(
          'success',
          scope === 'drafts'
            ? 'All drafts in this workspace have been cleared.'
            : 'Workspace data has been reset.'
        );
        router.refresh();
      } catch (err: unknown) {
        setConfirmClearScope(null);
        showBanner(
          'error',
          err instanceof Error ? err.message : 'Failed to clear workspace data.'
        );
      }
    });
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Proceed to login even if request fails
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="border-b border-[var(--border)] pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-3">
          <Settings className="w-3.5 h-3.5" />
          Website &amp; Brand Settings
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight font-serif text-[var(--text)]">
          Workspace &amp; Governance Preferences
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Configure your website identity, editorial strictness, workspaces, and account settings.
        </p>
      </div>

      {/* Feedback Banner */}
      <AnimatePresence>
        {banner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`p-3.5 rounded-2xl border text-xs font-medium flex items-center justify-between gap-3 ${
              banner.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-400'
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{banner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Brand & Website Profile */}
      <motion.form
        onSubmit={handleSaveProfile}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
                Website &amp; Brand Profile
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Identify the brand and website domain governed by this workspace.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--background)] border border-[var(--border)]">
              <BookOpen className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              {initialWorkspace.rulesCount} Rules
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--background)] border border-[var(--border)]">
              <Database className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              {initialWorkspace.factsCount} Facts
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--background)] border border-[var(--border)]">
              <FileText className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              {initialWorkspace.contentsCount} Drafts
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="workspace-name"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Workspace / Brand Name
            </label>
            <input
              id="workspace-name"
              type="text"
              required
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="e.g. Your Brand Name"
              className="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="website-url"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Primary Website URL
            </label>
            <input
              id="website-url"
              type="text"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://yourwebsite.com"
              className="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[var(--border)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>Signed in as</span>
            <span className="font-semibold text-[var(--text)]">{userEmail}</span>
          </div>

          <button
            type="submit"
            disabled={isSavingProfile}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            {isSavingProfile ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Save Website Settings</span>
              </>
            )}
          </button>
        </div>
      </motion.form>

      {/* 2. Brand Governance & Review Controls */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06 }}
        className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-6"
      >
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
                Brand Governance &amp; Review Policy
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Control how strictly drafts are checked before publication on your website.
              </p>
            </div>
          </div>

          {prefsSavedNotice && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
        </div>

        {/* Strictness Selector */}
        <div className="space-y-2.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Compliance Review Strictness
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                {
                  id: 'STRICT',
                  label: 'Strict',
                  desc: 'Block High & Medium policy flags before release.',
                },
                {
                  id: 'BALANCED',
                  label: 'Balanced',
                  desc: 'Block High risk claims; advise on Medium & tone.',
                },
                {
                  id: 'ADVISORY',
                  label: 'Advisory',
                  desc: 'Highlight suggestions without blocking publication.',
                },
              ] as const
            ).map((option) => {
              const active = prefs.strictness === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => updatePref('strictness', option.id)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#2E7D5B]/8 dark:bg-[#58C48F]/12 border-[#2E7D5B] dark:border-[#58C48F] shadow-xs'
                      : 'bg-[var(--background)] border-[var(--border)] hover:border-[var(--text-muted)]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text)]">
                      {option.label}
                    </span>
                    {active && (
                      <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">
                    {option.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Default Publishing Channel */}
        <div className="space-y-1.5 max-w-md">
          <label
            htmlFor="default-channel"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
          >
            Default Publishing Channel
          </label>
          <select
            id="default-channel"
            value={prefs.defaultChannel}
            onChange={(e) => updatePref('defaultChannel', e.target.value)}
            className="w-full p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25 cursor-pointer"
          >
            {CHANNEL_OPTIONS.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>
        </div>

        {/* Toggle Preferences */}
        <div className="space-y-3 pt-2 border-t border-[var(--border)]">
          {[
            {
              key: 'requireApproval' as const,
              title: 'Require Sign-Off Before Release',
              description:
                'Send reviewed drafts to the Approval Queue before marking copy ready for website publication.',
            },
            {
              key: 'expiryAlerts' as const,
              title: 'Fact Vault Expiration Alerts',
              description:
                'Surface alerts in the top notification bar when verified evidence is expired or within 30 days of expiry.',
            },
            {
              key: 'autoSaveDrafts' as const,
              title: 'Save Draft Revisions Automatically',
              description:
                'Persist updated draft copy automatically when applying suggested compliance fixes.',
            },
          ].map((toggle) => {
            const enabled = prefs[toggle.key];
            return (
              <div
                key={toggle.key}
                className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--border)]"
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--text)]">
                    {toggle.title}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {toggle.description}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => updatePref(toggle.key, !enabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    enabled
                      ? 'bg-[#2E7D5B] dark:bg-[#58C48F]'
                      : 'bg-[var(--border)]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* 3. Workspaces */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-4 border-b border-[var(--border)]">
          <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
              Workspaces
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Organize separate websites, brands, or product lines with isolated rules and fact vaults.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {workspaces.map((ws) => (
            <div
              key={ws.id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border ${
                ws.isCurrent
                  ? 'bg-emerald-500/5 border-emerald-500/30'
                  : 'bg-[var(--background)] border-[var(--border)]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--text)] truncate">
                    {ws.name}
                  </span>
                  {ws.isCurrent && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  {ws.websiteUrl ? `${ws.websiteUrl} • ` : ''}
                  {ws.rulesCount} rules • {ws.factsCount} facts • {ws.contentsCount} drafts
                </p>
              </div>

              {!ws.isCurrent && (
                <button
                  type="button"
                  disabled={isWorkspaceAction}
                  onClick={() => handleSwitchWorkspace(ws.id)}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-xs font-semibold text-[var(--text)] transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
                >
                  Switch
                </button>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreateWorkspace}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-3 border-t border-[var(--border)]"
        >
          <input
            type="text"
            value={newWorkspaceName}
            onChange={(e) => setNewWorkspaceName(e.target.value)}
            placeholder="New workspace or website name..."
            className="flex-1 p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 dark:focus:ring-[#58C48F]/25"
          />
          <button
            type="submit"
            disabled={isWorkspaceAction || !newWorkspaceName.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>Create Workspace</span>
          </button>
        </form>
      </motion.div>

      {/* Billing & Plan */}
      <motion.div
        id="billing"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14 }}
        className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
          <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
              Billing &amp; Plan
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Compare available plans or start a free review. Billing is managed during account setup.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/#pricing"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] text-white dark:text-[#07130E] text-xs font-semibold transition-colors"
          >
            View Plans
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:opacity-80 text-xs font-semibold text-[var(--text)] transition-colors"
          >
            Start Free Review
          </Link>
        </div>
      </motion.div>

      {/* 4. Appearance */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16 }}
        className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
          <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
              Appearance
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Choose the interface color scheme for your dashboard.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md">
          {(
            [
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = mounted && theme === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setTheme(mode.id)}
                className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] border-transparent shadow-xs'
                    : 'bg-[var(--background)] border-[var(--border)] text-[var(--text)] hover:border-[var(--text-muted)]/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* 5. Data Management & Account */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-6 rounded-3xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
          <Trash2 className="w-5 h-5 text-rose-500" />
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
              Data Management &amp; Session
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Manage workspace records or sign out of your Markwise account.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)]">
          <div>
            <p className="text-xs font-semibold text-[var(--text)]">
              Clear Drafts &amp; Reviews
            </p>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Remove all {initialWorkspace.contentsCount} content drafts and associated review flags while keeping your Rules and Fact Vault.
            </p>
          </div>
          <button
            type="button"
            disabled={isClearingData || initialWorkspace.contentsCount === 0}
            onClick={() => setConfirmClearScope('drafts')}
            className="px-4 py-2 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 self-start sm:self-auto shrink-0"
          >
            Clear Drafts
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--background)] border border-[var(--border)]">
          <div>
            <p className="text-xs font-semibold text-[var(--text)]">
              Reset Current Workspace
            </p>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Permanently delete all rules, facts, and drafts inside &ldquo;{initialWorkspace.name}&rdquo;.
            </p>
          </div>
          <button
            type="button"
            disabled={
              isClearingData ||
              (initialWorkspace.rulesCount === 0 &&
                initialWorkspace.factsCount === 0 &&
                initialWorkspace.contentsCount === 0)
            }
            onClick={() => setConfirmClearScope('all')}
            className="px-4 py-2 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 self-start sm:self-auto shrink-0"
          >
            Reset Workspace
          </button>
        </div>

        <div className="pt-2 flex items-center justify-end">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/30 text-xs font-semibold text-[var(--text)] transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSigningOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4" />
            )}
            <span>{isSigningOut ? 'Signing Out...' : 'Sign Out'}</span>
          </button>
        </div>
      </motion.div>

      {/* In-App Confirmation Modal (no window.confirm) */}
      <AnimatePresence>
        {confirmClearScope && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              className="w-full max-w-md rounded-3xl p-6 bg-[var(--card)] border border-[var(--border)] shadow-2xl space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[var(--text)]">
                    {confirmClearScope === 'drafts'
                      ? 'Clear All Drafts?'
                      : 'Reset Entire Workspace?'}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                    {confirmClearScope === 'drafts'
                      ? `This will permanently delete ${initialWorkspace.contentsCount} draft${initialWorkspace.contentsCount === 1 ? '' : 's'} and their review issues.`
                      : `This will permanently delete ${initialWorkspace.rulesCount} rules, ${initialWorkspace.factsCount} facts, and ${initialWorkspace.contentsCount} drafts in "${initialWorkspace.name}". This action cannot be undone.`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setConfirmClearScope(null)}
                  disabled={isClearingData}
                  className="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-semibold text-[var(--text)] hover:opacity-80 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  disabled={isClearingData}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {isClearingData && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {isClearingData ? 'Deleting...' : 'Yes, Delete Permanently'}
                  </span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
