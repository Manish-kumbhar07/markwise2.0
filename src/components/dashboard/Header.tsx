'use client';

import React, { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  Sun,
  Moon,
  Search,
  Bell,
  ChevronDown,
  AlertTriangle,
  ClipboardCheck,
  Database,
  BookOpen,
  FileCheck2,
  Settings,
  LogOut,
  Check,
  CheckCircle2,
  LayoutDashboard,
  X,
  Building2,
  Globe,
} from 'lucide-react';
import { switchWorkspace } from '@/app/actions/workspace';
import { roleLabel, type WorkspaceRole } from '@/lib/roles';

export interface HeaderUserInfo {
  email: string;
  displayName: string;
  initials: string;
  role: WorkspaceRole;
}

export interface HeaderWorkspaceInfo {
  id: string;
  name: string;
  websiteUrl: string;
  rulesCount: number;
  factsCount: number;
  pendingApprovalsCount: number;
  openIssuesCount: number;
}

export interface HeaderWorkspaceSummary {
  id: string;
  name: string;
  isCurrent: boolean;
}

export interface HeaderNotification {
  id: string;
  title: string;
  description: string;
  href: string;
  category: 'ISSUE' | 'APPROVAL' | 'FACT';
  severity: string;
}

export interface HeaderSearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Rule' | 'Fact' | 'Draft' | 'Page';
  href: string;
}

interface HeaderProps {
  user: HeaderUserInfo;
  workspace: HeaderWorkspaceInfo;
  workspaces: HeaderWorkspaceSummary[];
  notifications: HeaderNotification[];
  searchItems: HeaderSearchItem[];
}

const QUICK_PAGES: HeaderSearchItem[] = [
  { id: 'page-overview', title: 'Brand Governance Overview', subtitle: 'Workspace health and activity', category: 'Page', href: '/dashboard' },
  { id: 'page-rules', title: 'Brand Rules Engine', subtitle: 'Manage enforceable brand policies', category: 'Page', href: '/dashboard/rules' },
  { id: 'page-review', title: 'Content Pre-Publish Review', subtitle: 'Scan drafts with Gemini AI', category: 'Page', href: '/dashboard/review' },
  { id: 'page-approvals', title: 'Approval Queue', subtitle: 'Review and approve submitted drafts', category: 'Page', href: '/dashboard/approvals' },
  { id: 'page-facts', title: 'Fact Vault & Evidence Anchors', subtitle: 'Verified claims and citations', category: 'Page', href: '/dashboard/facts' },
  { id: 'page-settings', title: 'Website & Workspace Settings', subtitle: 'Brand profile, domain & preferences', category: 'Page', href: '/dashboard/settings' },
];

const ROLE_BADGE_CONFIG: Record<
  WorkspaceRole,
  { label: string; className: string }
> = {
  OWNER: {
    label: 'Owner',
    className:
      'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
  },
  BRAND_REVIEWER: {
    label: 'Reviewer',
    className:
      'bg-[#5B7C67]/15 text-[#2E7D5B] dark:text-[#92E0B4] border border-[#5B7C67]/30',
  },
  LEGAL_REVIEWER: {
    label: 'Legal',
    className:
      'bg-[#E85D3F]/15 text-[#E85D3F] border border-[#E85D3F]/30',
  },
  CONTENT_CREATOR: {
    label: 'Creator',
    className:
      'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30',
  },
  PUBLISHER: {
    label: 'Publisher',
    className:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
  },
  VIEWER: {
    label: 'Viewer',
    className:
      'bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/30',
  },
};

export function Header({
  user,
  workspace,
  workspaces,
  notifications,
  searchItems,
}: HeaderProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Notifications state
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  // Profile dropdown state
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [isSwitching, startSwitchTransition] = useTransition();
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(`mw_read_notifs_${workspace.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setReadIds(parsed);
      }
    } catch {
      // Ignore storage read errors
    }
  }, [workspace.id]);

  // Global keyboard shortcuts (Cmd/Ctrl+K to search, Escape to close menus)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchOpen(true);
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Outside click handler for all popovers
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !readIds.includes(n.id)),
    [notifications, readIds]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const combined = [...searchItems, ...QUICK_PAGES];
    if (!q) {
      return QUICK_PAGES;
    }
    return combined
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery, searchItems]);

  const markAsRead = (id: string) => {
    setReadIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try {
        localStorage.setItem(`mw_read_notifs_${workspace.id}`, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds(allIds);
    try {
      localStorage.setItem(`mw_read_notifs_${workspace.id}`, JSON.stringify(allIds));
    } catch {
      // Ignore storage write errors
    }
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  const handleSwitchWorkspace = (targetId: string) => {
    if (targetId === workspace.id || isSwitching) return;
    startSwitchTransition(async () => {
      try {
        await switchWorkspace(targetId);
        setProfileOpen(false);
        router.refresh();
      } catch (err) {
        console.error('Failed to switch workspace:', err);
      }
    });
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      window.location.assign('/login');
    }
  };

  const getSearchIcon = (cat: HeaderSearchItem['category']) => {
    switch (cat) {
      case 'Rule':
        return <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />;
      case 'Fact':
        return <Database className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />;
      case 'Draft':
        return <FileCheck2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      default:
        return <LayoutDashboard className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 sm:px-8 bg-[var(--card)]/90 backdrop-blur-md border-b border-[var(--border)] transition-colors duration-200">
      {/* Left: Working Global Search Bar (Cmd+K) */}
      <div ref={searchRef} className="relative flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => {
              setSearchOpen(true);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchResults.length > 0) {
                e.preventDefault();
                setSearchOpen(false);
                setSearchQuery('');
                router.push(searchResults[0].href);
              }
            }}
            placeholder="Search rules, facts, drafts, or pages..."
            aria-label="Search workspace"
            className="w-full pl-10 pr-14 py-2 text-xs rounded-xl bg-[var(--background)]/80 border border-[var(--border)] text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] focus:border-transparent transition-all"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)] bg-[var(--card)] border border-[var(--border)] rounded pointer-events-none">
              ⌘K
            </kbd>
          )}
        </div>

        {/* Search Dropdown */}
        {searchOpen && (
          <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-xl overflow-hidden z-50">
            <div className="px-3.5 py-2 border-b border-[var(--border)] flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span>{searchQuery.trim() ? 'Matching Workspace Results' : 'Quick Navigation'}</span>
              <span>{searchResults.length} result{searchResults.length === 1 ? '' : 's'}</span>
            </div>
            {searchResults.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                No rules, facts, or drafts matching &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto py-1.5">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery('');
                      router.push(item.href);
                    }}
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-[var(--background)] transition-colors cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-center shrink-0">
                      {getSearchIcon(item.category)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[var(--text)] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--background)] border border-[var(--border)] text-[var(--text-muted)] shrink-0">
                      {item.category}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Real Policies Pill, Bell Notifications, Theme Toggle & Brand Guardian Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Live Policies Status Link */}
        <Link
          href="/dashboard/rules"
          className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
            workspace.rulesCount > 0
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15'
              : 'bg-[var(--background)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              workspace.rulesCount > 0 ? 'bg-emerald-500' : 'bg-[var(--text-muted)]/50'
            }`}
          />
          <span>
            {workspace.rulesCount > 0
              ? `${workspace.rulesCount} Active Rule${workspace.rulesCount === 1 ? '' : 's'}`
              : 'No Rules Set'}
          </span>
        </Link>

        {/* Notifications Bell Popover */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
              setSearchOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className={`relative p-2 rounded-xl transition-colors cursor-pointer border ${
              notifOpen
                ? 'bg-[var(--background)] border-[var(--border)] text-[var(--text)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)] border-transparent hover:border-[var(--border)]'
            }`}
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] text-[9px] font-bold flex items-center justify-center shadow-xs">
                {unreadNotifications.length > 9 ? '9+' : unreadNotifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-[var(--text)]">
                    Governance Alerts
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {unreadNotifications.length > 0
                      ? `${unreadNotifications.length} unread alert${unreadNotifications.length === 1 ? '' : 's'} in ${workspace.name}`
                      : `All caught up in ${workspace.name}`}
                  </p>
                </div>
                {unreadNotifications.length > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11px] font-semibold text-[#2E7D5B] dark:text-[#58C48F] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border)]">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-[var(--text)]">
                      No active compliance alerts
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Flagged copy issues, pending approvals, and expiring facts will show up here.
                    </p>
                  </div>
                ) : (
                  notifications.map((item) => {
                    const isRead = readIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          markAsRead(item.id);
                          setNotifOpen(false);
                          router.push(item.href);
                        }}
                        className={`w-full px-4 py-3 text-left flex items-start gap-3 hover:bg-[var(--background)] transition-colors cursor-pointer ${
                          isRead ? 'opacity-65' : ''
                        }`}
                      >
                        <div
                          className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            item.category === 'ISSUE'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                              : item.category === 'APPROVAL'
                              ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                              : 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                          }`}
                        >
                          {item.category === 'ISSUE' && <AlertTriangle className="w-3.5 h-3.5" />}
                          {item.category === 'APPROVAL' && <ClipboardCheck className="w-3.5 h-3.5" />}
                          {item.category === 'FACT' && <Database className="w-3.5 h-3.5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            {!isRead && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B] dark:bg-[#58C48F] shrink-0" />
                            )}
                            <p className="text-xs font-semibold text-[var(--text)] truncate">
                              {item.title}
                            </p>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5 line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--background)]/60 flex items-center justify-between text-[11px]">
                <Link
                  href="/dashboard/approvals"
                  onClick={() => setNotifOpen(false)}
                  className="font-semibold text-[#2E7D5B] dark:text-[#58C48F] hover:underline"
                >
                  Open Approval Queue
                </Link>
                <Link
                  href="/dashboard/review"
                  onClick={() => setNotifOpen(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  Review Drafts &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle (Sun / Moon) */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--background)]/80 hover:bg-[var(--background)] border border-[var(--border)] text-[var(--text)] transition-all duration-200 shadow-2xs hover:shadow-xs cursor-pointer active:scale-95"
        >
          {mounted ? (
            resolvedTheme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#A7ECC5] transition-transform duration-200 hover:rotate-45" />
            ) : (
              <Moon className="w-4 h-4 text-[#1F2D27] transition-transform duration-200 hover:-rotate-12" />
            )
          ) : (
            <div className="w-4 h-4 rounded-full bg-[var(--border)] animate-pulse" />
          )}
        </button>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-[var(--border)] mx-0.5" />

        {/* User Profile / Brand Guardian Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
              setSearchOpen(false);
            }}
            aria-label="Account and workspace menu"
            aria-expanded={profileOpen}
            className={`flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl transition-colors cursor-pointer group ${
              profileOpen ? 'bg-[var(--background)]' : 'hover:bg-[var(--background)]/70'
            }`}
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] flex items-center justify-center font-bold text-xs shadow-xs border border-[#256B4C]/30 dark:border-[#A7ECC5]/40">
                {user.initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-[var(--card)] rounded-full" />
            </div>
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                ROLE_BADGE_CONFIG[user.role]?.className ?? ROLE_BADGE_CONFIG.VIEWER.className
              }`}
            >
              {ROLE_BADGE_CONFIG[user.role]?.label ?? 'Viewer'}
            </span>
            <div className="hidden md:flex flex-col text-left max-w-[160px]">
              <span className="text-xs font-semibold text-[var(--text)] group-hover:text-[#2E7D5B] dark:group-hover:text-[#A7ECC5] transition-colors truncate">
                {workspace.name}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] truncate">
                {user.email || user.displayName}
              </span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--text)] transition-transform ${
                profileOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xl overflow-hidden z-50">
              {/* Account Summary */}
              <div className="p-4 border-b border-[var(--border)] space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] flex items-center justify-center font-bold text-sm shrink-0">
                    {user.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--text)] truncate">
                      {user.displayName}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {user.email}
                    </p>
                    <p className="text-[10px] font-semibold text-[#2E7D5B] dark:text-[#A7ECC5] truncate">
                      {roleLabel(user.role)}
                    </p>
                  </div>
                </div>

                {workspace.websiteUrl && (
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] bg-[var(--background)] px-2.5 py-1.5 rounded-lg border border-[var(--border)] truncate">
                    <Globe className="w-3 h-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="truncate">{workspace.websiteUrl}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
                  <div className="p-2 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-xs font-bold text-[var(--text)]">{workspace.rulesCount}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">Rules</div>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-xs font-bold text-[var(--text)]">{workspace.factsCount}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">Facts</div>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    <div className="text-xs font-bold text-[var(--text)]">{workspace.pendingApprovalsCount}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">Pending</div>
                  </div>
                </div>
              </div>

              {/* Workspace Switcher (only shown if user has multiple workspaces) */}
              {workspaces.length > 1 && (
                <div className="p-2 border-b border-[var(--border)]">
                  <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Switch Workspace
                  </div>
                  <div className="space-y-0.5 max-h-32 overflow-y-auto">
                    {workspaces.map((ws) => (
                      <button
                        key={ws.id}
                        type="button"
                        disabled={isSwitching}
                        onClick={() => handleSwitchWorkspace(ws.id)}
                        className={`w-full px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          ws.isCurrent
                            ? 'bg-[#2E7D5B]/10 dark:bg-[#58C48F]/15 text-[#2E7D5B] dark:text-[#A7ECC5] font-semibold'
                            : 'text-[var(--text)] hover:bg-[var(--background)]'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Building2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{ws.name}</span>
                        </span>
                        {ws.isCurrent && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className="p-2 space-y-0.5 border-b border-[var(--border)]">
                <Link
                  href="/dashboard/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[var(--text)] hover:bg-[var(--background)] transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Website &amp; Workspace Settings</span>
                </Link>
                <Link
                  href="/dashboard/rules"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[var(--text)] hover:bg-[var(--background)] transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Brand Rules Engine</span>
                </Link>
                <Link
                  href="/dashboard/facts"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-[var(--text)] hover:bg-[var(--background)] transition-colors"
                >
                  <Database className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Fact Vault</span>
                </Link>
              </div>

              {/* Sign Out */}
              <div className="p-2">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
