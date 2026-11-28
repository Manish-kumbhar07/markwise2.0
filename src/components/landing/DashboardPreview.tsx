'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from 'next-themes';
import {
  Shield,
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  ClipboardCheck,
  Database,
  Settings,
  Search,
  Bell,
  Moon,
  Sun,
  ChevronDown,
  Sparkles,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  Check,
  Plus,
  RotateCcw,
  Loader2,
  XCircle,
  Globe,
  X,
} from 'lucide-react';

type TabId = 'overview' | 'rules' | 'review' | 'approvals' | 'facts' | 'settings';

interface DemoRule {
  id: string;
  code: string;
  title: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  active: boolean;
}

interface DemoFact {
  id: string;
  claim: string;
  source: string;
}

interface DemoApproval {
  id: string;
  title: string;
  excerpt: string;
  risk: 'HIGH' | 'LOW';
  status: 'IN_REVIEW' | 'APPROVED' | 'REVISIONS';
}

const INITIAL_DRAFT =
  'Our next-generation platform guarantees the fastest enterprise deployment times in the industry, empowering teams to launch global campaigns with confidence.';

const INITIAL_RULES: DemoRule[] = [
  {
    id: 'r1',
    code: 'BR-014 v1',
    title: 'Unsupported Performance Superlatives',
    severity: 'HIGH',
    active: true,
  },
  {
    id: 'r2',
    code: 'BR-009 v2',
    title: 'Absolute Security Guarantees',
    severity: 'HIGH',
    active: true,
  },
  {
    id: 'r3',
    code: 'BR-021 v1',
    title: 'Authoritative B2B Brand Voice',
    severity: 'MEDIUM',
    active: true,
  },
];

const INITIAL_FACTS: DemoFact[] = [
  {
    id: 'f1',
    claim: 'SOC 2 Type II audited controls across production infrastructure',
    source: 'Annual Trust Audit Report',
  },
  {
    id: 'f2',
    claim: '99.95% measured uptime across multi-region cloud deployments',
    source: 'Q4 Reliability Telemetry',
  },
];

const INITIAL_APPROVALS: DemoApproval[] = [
  {
    id: 'a1',
    title: 'Q4 Enterprise Launch Copy',
    excerpt:
      'Designed for high-speed performance with traceable brand approvals and verified evidence anchors.',
    risk: 'LOW',
    status: 'IN_REVIEW',
  },
];

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'rules', label: 'Brand Rules', icon: BookOpen },
  { id: 'review', label: 'Content Review', icon: FileCheck2 },
  { id: 'approvals', label: 'Approvals', icon: ClipboardCheck },
  { id: 'facts', label: 'Fact Vault', icon: Database },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const SCENARIO_SHORTCUTS: Array<{
  tab: TabId;
  label: string;
  hint: string;
}> = [
  { tab: 'overview', label: 'Overview', hint: 'Health & metrics' },
  { tab: 'review', label: '1. Fix Flagged Copy', hint: 'Redline + rewrite' },
  { tab: 'facts', label: '2. Verify Fact Vault', hint: 'Source anchors' },
  { tab: 'rules', label: '3. Enforce Rulebook', hint: 'Policy toggles' },
  { tab: 'approvals', label: '4. Approve & Release', hint: 'Sign-off queue' },
];

export function DashboardPreview() {
  const { resolvedTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (resolvedTheme === 'light') setDarkMode(false);
    else if (resolvedTheme === 'dark') setDarkMode(true);
  }, [resolvedTheme]);

  // Workspace state
  const [workspaceName, setWorkspaceName] = useState('My Workspace');
  const [websiteUrl, setWebsiteUrl] = useState('https://markwise.ai');
  const [strictness, setStrictness] = useState<'STRICT' | 'BALANCED' | 'ADVISORY'>('BALANCED');

  // Interactive governance state
  const [rules, setRules] = useState<DemoRule[]>(INITIAL_RULES);
  const [facts, setFacts] = useState<DemoFact[]>(INITIAL_FACTS);
  const [approvals, setApprovals] = useState<DemoApproval[]>(INITIAL_APPROVALS);

  // Content review state
  const [draftText, setDraftText] = useState(INITIAL_DRAFT);
  const [isScanning, setIsScanning] = useState(false);
  const [issueResolved, setIssueResolved] = useState(false);
  const [hasScanned, setHasScanned] = useState(true);

  // Top bar popovers & search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  // Quick-add form states
  const [newRuleTitle, setNewRuleTitle] = useState('');
  const [newFactClaim, setNewFactClaim] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Derived metrics
  const activeRulesCount = rules.filter((r) => r.active).length;
  const pendingApprovalsCount = approvals.filter((a) => a.status === 'IN_REVIEW').length;
  const approvedCount = approvals.filter((a) => a.status === 'APPROVED').length;
  const hasFlaggedPhrase =
    !issueResolved &&
    (draftText.toLowerCase().includes('guarantees the fastest') ||
      draftText.toLowerCase().includes('100% unbreakable') ||
      draftText.toLowerCase().includes('zero risk'));
  const openFlagsCount = hasScanned && hasFlaggedPhrase ? 1 : 0;
  const resolvedFixesCount = issueResolved ? 2 : 1;
  const trackedDraftsCount = 2 + approvedCount;

  const brandHealthScore = useMemo(() => {
    if (openFlagsCount === 0) return 100;
    return 86;
  }, [openFlagsCount]);

  const complianceBars = useMemo(
    () => [
      {
        id: 'launch',
        label: 'Launch Copy',
        clean: openFlagsCount === 0 ? 3 : 1,
        open: openFlagsCount,
        resolved: issueResolved ? 2 : 1,
      },
      {
        id: 'security',
        label: 'Security Brief',
        clean: 3,
        open: 0,
        resolved: 1,
      },
      {
        id: 'pricing',
        label: 'Pricing FAQ',
        clean: 2 + approvedCount,
        open: 0,
        resolved: 1,
      },
    ],
    [openFlagsCount, issueResolved, approvedCount]
  );

  const initials = useMemo(() => {
    const parts = workspaceName.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return workspaceName.slice(0, 2).toUpperCase() || 'MW';
  }, [workspaceName]);

  const notifications = useMemo(() => {
    const items: Array<{ id: string; title: string; subtitle: string; tab: TabId; tone: 'coral' | 'amber' }> = [];
    if (openFlagsCount > 0) {
      items.push({
        id: 'n-flag',
        title: 'HIGH Severity Claim Flagged',
        subtitle: '"guarantees the fastest" violates BR-014 v1',
        tab: 'review',
        tone: 'coral',
      });
    }
    if (pendingApprovalsCount > 0) {
      items.push({
        id: 'n-approval',
        title: `${pendingApprovalsCount} Draft Pending Sign-Off`,
        subtitle: 'Q4 Enterprise Launch Copy awaiting release',
        tab: 'approvals',
        tone: 'amber',
      });
    }
    return items;
  }, [openFlagsCount, pendingApprovalsCount]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base: Array<{ label: string; category: string; tab: TabId }> = [
      ...NAV_ITEMS.map((n) => ({ label: n.label, category: 'Page', tab: n.id })),
      ...rules.map((r) => ({ label: `${r.code} — ${r.title}`, category: 'Rule', tab: 'rules' as TabId })),
      ...facts.map((f) => ({ label: f.claim, category: 'Fact', tab: 'facts' as TabId })),
    ];
    if (!q) return base.slice(0, 5);
    return base.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [searchQuery, rules, facts]);

  const closeAllPopovers = () => {
    setSearchOpen(false);
    setBellOpen(false);
    setProfileOpen(false);
  };

  const navigateTab = (tab: TabId) => {
    setActiveTab(tab);
    closeAllPopovers();
  };

  const handleRunScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setHasScanned(true);
      const stillViolates =
        draftText.toLowerCase().includes('guarantees the fastest') ||
        draftText.toLowerCase().includes('100% unbreakable') ||
        draftText.toLowerCase().includes('zero risk');
      setIssueResolved(!stillViolates);
      showToast(
        stillViolates
          ? 'Scan complete: 1 High Severity policy flag detected.'
          : 'Clean scan! Zero policy violations detected.'
      );
    }, 650);
  };

  const handleApplyFix = () => {
    const updated = draftText
      .replace(/guarantees the fastest/gi, 'is designed for high-speed performance and rapid')
      .replace(/100% unbreakable/gi, 'enterprise-grade defense-in-depth')
      .replace(/zero risk/gi, 'reduced compliance risk');
    setDraftText(
      updated === draftText
        ? 'Designed for high-speed performance across global enterprise deployments.'
        : updated
    );
    setIssueResolved(true);
    setHasScanned(true);
    showToast('Fix applied! Brand Health Index updated to 100%.');
  };

  const handleToggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleTitle.trim()) return;
    const nextNum = 22 + rules.length;
    setRules((prev) => [
      {
        id: `r-${Date.now()}`,
        code: `BR-0${nextNum} v1`,
        title: newRuleTitle.trim(),
        severity: 'MEDIUM',
        active: true,
      },
      ...prev,
    ]);
    setNewRuleTitle('');
    showToast('Brand rule added to workspace codex.');
  };

  const handleAddFact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFactClaim.trim()) return;
    setFacts((prev) => [
      {
        id: `f-${Date.now()}`,
        claim: newFactClaim.trim(),
        source: 'Workspace Verified Evidence',
      },
      ...prev,
    ]);
    setNewFactClaim('');
    showToast('Verified fact anchored to Fact Vault.');
  };

  const handleApprovalAction = (id: string, action: 'APPROVED' | 'REVISIONS') => {
    setApprovals((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: action } : item))
    );
    showToast(
      action === 'APPROVED'
        ? 'Draft signed off & cleared for release.'
        : 'Returned draft for compliance revisions.'
    );
  };

  const handleResetDemo = () => {
    setWorkspaceName('My Workspace');
    setWebsiteUrl('https://markwise.ai');
    setStrictness('BALANCED');
    setRules(INITIAL_RULES);
    setFacts(INITIAL_FACTS);
    setApprovals(INITIAL_APPROVALS);
    setDraftText(INITIAL_DRAFT);
    setIssueResolved(false);
    setHasScanned(true);
    setNotificationsRead(false);
    setActiveTab('overview');
    closeAllPopovers();
    showToast('Interactive dashboard reset.');
  };

  // Theme tokens matching Botanical Sage Light Mode & Evergreen Obsidian Dark Mode
  const t = darkMode
    ? {
        canvas: 'bg-[#07130E]',
        surface: 'bg-[#0E1F18]',
        card: 'bg-[#0E1F18]',
        input: 'bg-[#07130E]',
        border: 'border-[#1E382D]',
        text: 'text-[#ECF4EF]',
        muted: 'text-[#94ABA0]',
        subtleBg: 'bg-[#143326]/70',
        primaryBtn: 'bg-[#58C48F] hover:bg-[#7AD6A8] text-[#07130E]',
        secondaryBtn: 'bg-[#0E1F18] hover:bg-[#173026] text-[#ECF4EF] border-[#1E382D]',
        activeNav: 'bg-[#143326] border-[#24523E] text-[#A7ECC5]',
        activeBar: 'bg-[#58C48F]',
      }
    : {
        canvas: 'bg-[#F5F9F4]',
        surface: 'bg-[#FFFFFF]',
        card: 'bg-[#FFFFFF]',
        input: 'bg-[#FFFFFF]',
        border: 'border-[#CFE4D8]',
        text: 'text-[#1F2D27]',
        muted: 'text-[#52665D]',
        subtleBg: 'bg-[#E6F1EB]',
        primaryBtn: 'bg-[#2E7D5B] hover:bg-[#256B4C] text-white',
        secondaryBtn: 'bg-white hover:bg-[#E6F1EB] text-[#1F2D27] border-[#CFE4D8]',
        activeNav: 'bg-[#E6F1EB] border-[#CFE4D8] text-[#256B4C]',
        activeBar: 'bg-[#2E7D5B]',
      };

  const renderHighlightedDraft = () => {
    const regex = /(guarantees the fastest|100% unbreakable|zero risk)/gi;
    const parts = draftText.split(regex);
    return parts.map((part, idx) =>
      regex.test(part) && !issueResolved ? (
        <span
          key={idx}
          className="px-1 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border-b-2 border-amber-500 font-semibold"
        >
          {part}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* 1-Click Scenario Shortcuts above the interactive workspace */}
      <div
        role="tablist"
        aria-label="Jump to interactive workspace workflow"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {SCENARIO_SHORTCUTS.map((scenario) => {
          const isActive = activeTab === scenario.tab;
          return (
            <button
              key={scenario.tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => navigateTab(scenario.tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#58C48F] ${
                isActive
                  ? 'bg-[#58C48F] text-[#07130E] border-[#58C48F] shadow-md'
                  : 'bg-[#10291F] dark:bg-[#0E1F18] text-[#D3E8DC] border-[#264A3B] dark:border-[#1E382D] hover:bg-[#16382A] hover:text-white'
              }`}
            >
              <span>{scenario.label}</span>
              <span
                className={`hidden sm:inline text-[10px] font-normal ${
                  isActive ? 'text-[#07130E]/80' : 'text-[#94ABA0]'
                }`}
              >
                · {scenario.hint}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className={`relative w-full rounded-2xl sm:rounded-3xl border ${t.border} ${t.canvas} ${t.text} shadow-[0_28px_70px_-14px_rgba(4,12,8,0.55)] overflow-hidden transition-colors duration-200 text-left`}
      >
      {/* Floating Interactive Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute bottom-3 right-3 z-40 px-3 py-2 rounded-xl bg-[#183529] dark:bg-[#0E1F18] text-white text-[11px] font-medium shadow-lg flex items-center gap-2 border border-[#58C48F]/35"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#58C48F] shrink-0" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-h-[470px] sm:min-h-[505px]">
        {/* Slim Left Icon Sidebar (Matches Uploaded Screenshot) */}
        <aside
          className={`w-12 sm:w-14 shrink-0 ${t.surface} border-r ${t.border} flex flex-col items-center justify-between py-3.5 z-20 transition-colors`}
        >
          {/* Brand Shield Logo */}
          <button
            type="button"
            onClick={() => navigateTab('overview')}
            title="Brand Governance Overview"
            className="w-9 h-9 rounded-xl bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
          >
            <Shield className="w-4 h-4 stroke-[2.2]" />
          </button>

          {/* Navigation Icons */}
          <nav className="flex flex-col items-center gap-2 w-full px-1.5" aria-label="Interactive preview navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`relative group w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer border ${
                    isActive
                      ? `${t.activeNav} shadow-xs`
                      : `border-transparent ${t.muted} hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5`
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="preview-sidebar-accent"
                      className={`absolute -left-1.5 top-1/2 -translate-y-1/2 w-1 h-4 ${t.activeBar} rounded-r-full`}
                    />
                  )}
                  <Icon className="w-4 h-4 stroke-[2]" />
                </button>
              );
            })}
          </nav>

          {/* Reset Sandbox Button */}
          <button
            type="button"
            onClick={handleResetDemo}
            title="Reset Interactive Preview"
            aria-label="Reset Interactive Preview"
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.muted} hover:text-[#2E7D5B] dark:hover:text-[#A7ECC5] transition-colors cursor-pointer`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </aside>

        {/* Right Column: Top Header + Active Dashboard Screen */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar (Matches Uploaded Screenshot) */}
          <header
            className={`min-h-[48px] px-3 sm:px-4 py-2 ${t.surface} border-b ${t.border} flex items-center justify-between gap-2 relative z-30 transition-colors`}
          >
            {/* Interactive Search Box */}
            <div className="relative flex-1 max-w-[230px] sm:max-w-[260px]">
              <Search className={`w-3.5 h-3.5 ${t.muted} absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none`} />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  setBellOpen(false);
                  setProfileOpen(false);
                  setSearchOpen(true);
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search rules, facts, drafts, or pages..."
                className={`w-full pl-8 pr-8 py-1.5 rounded-xl border ${t.border} ${t.input} text-[11px] ${t.text} placeholder:text-[#52665D] dark:placeholder:text-[#94ABA0] focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F]`}
              />
              <span
                className={`hidden sm:inline-block absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-mono px-1 py-0.5 rounded border ${t.border} ${t.muted}`}
              >
                ⌘K
              </span>

              {/* Search Dropdown */}
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className={`absolute left-0 right-0 mt-1.5 rounded-xl border ${t.border} ${t.card} shadow-xl p-1.5 z-50 space-y-0.5`}
                  >
                    <div className="flex items-center justify-between px-2 py-1">
                      <span className={`text-[9px] font-bold uppercase tracking-wider ${t.muted}`}>
                        Quick Jump
                      </span>
                      <button
                        type="button"
                        onClick={() => setSearchOpen(false)}
                        className={`${t.muted} hover:opacity-80 cursor-pointer`}
                        aria-label="Close search"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    {searchResults.length > 0 ? (
                      searchResults.map((res, idx) => (
                        <button
                          key={`${res.label}-${idx}`}
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            navigateTab(res.tab);
                          }}
                          className={`w-full px-2 py-1.5 rounded-lg text-left text-[11px] flex items-center justify-between gap-2 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer`}
                        >
                          <span className="truncate font-medium">{res.label}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded ${t.subtleBg} ${t.muted} shrink-0`}>
                            {res.category}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className={`px-2 py-2 text-[11px] ${t.muted}`}>No matches found</div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Top Bar Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Active Rules Pill */}
              <button
                type="button"
                onClick={() => navigateTab('rules')}
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${t.border} ${t.input} text-[10px] font-semibold ${t.text} hover:border-emerald-500/40 transition-colors cursor-pointer`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    activeRulesCount > 0 ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
                <span>
                  {activeRulesCount > 0 ? `${activeRulesCount} Rules Active` : 'No Rules Set'}
                </span>
              </button>

              {/* Bell Notification Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setProfileOpen(false);
                    setBellOpen((prev) => !prev);
                  }}
                  aria-label="Notifications"
                  className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full border ${t.border} ${t.input} flex items-center justify-center ${t.muted} hover:text-[#2E7D5B] dark:hover:text-[#A7ECC5] transition-colors cursor-pointer`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  {notifications.length > 0 && !notificationsRead && (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#0E1F18]" />
                  )}
                </button>

                <AnimatePresence>
                  {bellOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className={`absolute right-0 mt-1.5 w-60 rounded-2xl border ${t.border} ${t.card} shadow-xl p-2.5 z-50 space-y-2`}
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-current/10">
                        <span className="text-[11px] font-bold">Governance Alerts</span>
                        {notifications.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setNotificationsRead(true)}
                            className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <div className={`py-3 text-center text-[11px] ${t.muted}`}>
                          All clear! Zero open governance alerts.
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          {notifications.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => navigateTab(n.tab)}
                              className={`w-full p-2 rounded-xl border ${t.border} ${t.canvas} text-left hover:border-emerald-500/40 transition-colors cursor-pointer`}
                            >
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    n.tone === 'coral' ? 'bg-[#2E7D5B] dark:bg-[#58C48F]' : 'bg-amber-500'
                                  }`}
                                />
                                <span>{n.title}</span>
                              </div>
                              <p className={`text-[10px] ${t.muted} mt-0.5 pl-3`}>
                                {n.subtitle}
                              </p>
                            </button>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Interactive Light / Dark Theme Toggle */}
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                title={darkMode ? 'Switch Preview to Light Mode' : 'Switch Preview to Dark Mode'}
                aria-label="Toggle dashboard preview theme"
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border ${t.border} ${t.input} flex items-center justify-center ${t.muted} hover:text-[#2E7D5B] dark:hover:text-[#A7ECC5] transition-colors cursor-pointer`}
              >
                {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              </button>

              {/* Workspace Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setBellOpen(false);
                    setProfileOpen((prev) => !prev);
                  }}
                  className={`flex items-center gap-1.5 pl-1 pr-1.5 py-0.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer`}
                >
                  <div className="relative w-7 h-7 rounded-xl bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {initials}
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#58C48F] ring-2 ring-[#FFFFFF] dark:ring-[#0E1F18]" />
                  </div>
                  <div className="hidden sm:block text-left leading-tight max-w-[92px]">
                    <div className="text-[10px] font-bold truncate">{workspaceName}</div>
                    <div className={`text-[9px] ${t.muted} truncate`}>Interactive Demo</div>
                  </div>
                  <ChevronDown className={`w-3 h-3 ${t.muted} hidden sm:block`} />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className={`absolute right-0 mt-1.5 w-52 rounded-2xl border ${t.border} ${t.card} shadow-xl p-2.5 z-50 space-y-2`}
                    >
                      <div className="pb-2 border-b border-current/10">
                        <div className="text-xs font-bold truncate">{workspaceName}</div>
                        <div className={`text-[10px] ${t.muted} truncate`}>{websiteUrl}</div>
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-center">
                        <div className={`p-1.5 rounded-lg ${t.canvas}`}>
                          <div className="text-xs font-bold">{activeRulesCount}</div>
                          <div className={`text-[9px] ${t.muted}`}>Rules</div>
                        </div>
                        <div className={`p-1.5 rounded-lg ${t.canvas}`}>
                          <div className="text-xs font-bold">{facts.length}</div>
                          <div className={`text-[9px] ${t.muted}`}>Facts</div>
                        </div>
                        <div className={`p-1.5 rounded-lg ${t.canvas}`}>
                          <div className="text-xs font-bold">{pendingApprovalsCount}</div>
                          <div className={`text-[9px] ${t.muted}`}>Queue</div>
                        </div>
                      </div>
                      <div className="space-y-1 pt-1">
                        <button
                          type="button"
                          onClick={() => navigateTab('settings')}
                          className="w-full px-2.5 py-1.5 rounded-lg text-left text-[11px] font-medium hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2 cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>Workspace Settings</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleResetDemo}
                          className="w-full px-2.5 py-1.5 rounded-lg text-left text-[11px] font-medium text-[#52665D] dark:text-[#94ABA0] hover:bg-[#2E7D5B]/10 flex items-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Sandbox</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Main Interactive Viewport */}
          <div className="flex-1 p-3.5 sm:p-5 overflow-hidden">
            <AnimatePresence mode="wait">
              {/* TAB 1: BRAND GOVERNANCE OVERVIEW (Matches Uploaded Screenshot) */}
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  {/* Workspace Pill + Title + CTA Buttons */}
                  <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3.5 border-b ${t.border}`}>
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-[10px] font-semibold mb-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>{workspaceName}</span>
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold font-serif tracking-tight leading-tight">
                        Brand Governance Overview
                      </h2>
                      <p className={`text-[11px] ${t.muted} mt-0.5`}>
                        Live compliance overview across your brand rules, verified facts, and scanned drafts.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigateTab('review')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold shadow-xs transition-all cursor-pointer active:scale-95 ${t.primaryBtn}`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Scan New Draft</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTab('rules')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer active:scale-95 ${t.secondaryBtn}`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Manage Rules</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 Interactive KPI Cards (Matches Uploaded Screenshot) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {/* KPI 1: Brand Health Index */}
                    <button
                      type="button"
                      onClick={() => navigateTab('review')}
                      className={`p-3 rounded-2xl border ${t.border} ${t.card} shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all text-left cursor-pointer group`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className={`text-[9px] font-bold uppercase tracking-wider ${t.muted} truncate`}>
                          BRAND HEALTH INDEX
                        </span>
                        <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <TrendingUp className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xl font-extrabold tracking-tight">
                          {brandHealthScore}%
                        </span>
                        <span
                          className={`text-[10px] font-semibold ${
                            brandHealthScore === 100
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-[#4A5C6A]'
                          }`}
                        >
                          {brandHealthScore === 100 ? 'Optimal' : '1 Flag'}
                        </span>
                      </div>
                      <p className={`text-[9px] ${t.muted} mt-1 truncate`}>
                        Calculated across {trackedDraftsCount} workspace drafts
                      </p>
                    </button>

                    {/* KPI 2: Active Brand Rules */}
                    <button
                      type="button"
                      onClick={() => navigateTab('rules')}
                      className={`p-3 rounded-2xl border ${t.border} ${t.card} shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all text-left cursor-pointer group`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className={`text-[9px] font-bold uppercase tracking-wider ${t.muted} truncate`}>
                          ACTIVE BRAND RULES
                        </span>
                        <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                          <BookOpen className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xl font-extrabold tracking-tight">
                          {activeRulesCount}
                        </span>
                        <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                          {activeRulesCount > 0 ? 'Enforced' : 'None yet'}
                        </span>
                      </div>
                      <p className={`text-[9px] ${t.muted} mt-1 truncate`}>
                        Codified policies applied across drafts
                      </p>
                    </button>

                    {/* KPI 3: Fact Vault Anchors */}
                    <button
                      type="button"
                      onClick={() => navigateTab('facts')}
                      className={`p-3 rounded-2xl border ${t.border} ${t.card} shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all text-left cursor-pointer group`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className={`text-[9px] font-bold uppercase tracking-wider ${t.muted} truncate`}>
                          FACT VAULT ANCHORS
                        </span>
                        <span className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                          <Database className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xl font-extrabold tracking-tight">
                          {facts.length}
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {facts.length > 0 ? 'Verified' : 'None yet'}
                        </span>
                      </div>
                      <p className={`text-[9px] ${t.muted} mt-1 truncate`}>
                        Approved evidence and citations
                      </p>
                    </button>

                    {/* KPI 4: Pending Approvals */}
                    <button
                      type="button"
                      onClick={() => navigateTab('approvals')}
                      className={`p-3 rounded-2xl border ${t.border} ${t.card} shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all text-left cursor-pointer group`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className={`text-[9px] font-bold uppercase tracking-wider ${t.muted} truncate`}>
                          PENDING APPROVALS
                        </span>
                        <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                          <Clock className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xl font-extrabold tracking-tight">
                          {pendingApprovalsCount}
                        </span>
                        <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                          In Review
                        </span>
                      </div>
                      <p className={`text-[9px] ${t.muted} mt-1 truncate`}>
                        Awaiting compliance sign-off
                      </p>
                    </button>
                  </div>

                  {/* Content Compliance Breakdown Chart Card (Matches Uploaded Screenshot) */}
                  <div className={`p-4 rounded-2xl border ${t.border} ${t.card} shadow-2xs space-y-3`}>
                    <div className={`flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b ${t.border}`}>
                      <div>
                        <h3 className="text-sm font-bold font-serif leading-tight">
                          Content Compliance Breakdown
                        </h3>
                        <p className={`text-[10px] ${t.muted} mt-0.5`}>
                          Actual clean drafts, open policy flags, and applied fixes from your workspace database.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>{trackedDraftsCount} Tracked Drafts</span>
                      </span>
                    </div>

                    {/* Legend */}
                    <div className="flex items-center justify-end gap-3 text-[10px] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-[#2E7D5B] dark:bg-[#58C48F]" />
                        <span>Clean Drafts</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#D97706] dark:text-[#FBBF24]">
                        <span className="w-2 h-2 rounded-full bg-[#D97706] dark:bg-[#FBBF24]" />
                        <span>Open Flags</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#256B4C] dark:text-[#A7ECC5]">
                        <span className="w-2 h-2 rounded-full bg-[#68B68F] dark:bg-[#A7ECC5]" />
                        <span>Resolved Fixes</span>
                      </span>
                    </div>

                    {/* Interactive Animated Bar Chart */}
                    <div className="relative pt-1">
                      <div className="grid grid-cols-3 gap-4 items-end h-32 px-2">
                        {complianceBars.map((bar) => {
                          const isHovered = hoveredBar === bar.id;
                          return (
                            <div
                              key={bar.id}
                              onMouseEnter={() => setHoveredBar(bar.id)}
                              onMouseLeave={() => setHoveredBar(null)}
                              onClick={() => navigateTab('review')}
                              className="relative flex flex-col items-center h-full justify-end cursor-pointer group"
                            >
                              {isHovered && (
                                <div
                                  className={`absolute -top-8 z-20 px-2 py-1 rounded-lg border ${t.border} ${t.card} shadow-md text-[9px] whitespace-nowrap font-medium`}
                                >
                                  Clean: {bar.clean} · Open: {bar.open} · Fixed: {bar.resolved}
                                </div>
                              )}
                              <div className="flex items-end gap-1.5 h-24 w-full justify-center">
                                <motion.div
                                  animate={{ height: `${Math.min(100, bar.clean * 26)}%` }}
                                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                                  className="w-4 sm:w-5 rounded-t-md bg-[#2E7D5B] dark:bg-[#58C48F] min-h-[8px]"
                                />
                                <motion.div
                                  animate={{ height: `${Math.min(100, bar.open * 34)}%` }}
                                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                                  className={`w-4 sm:w-5 rounded-t-md bg-[#D97706] dark:bg-[#FBBF24] ${
                                    bar.open > 0 ? 'min-h-[10px]' : 'min-h-[3px] opacity-30'
                                  }`}
                                />
                                <motion.div
                                  animate={{ height: `${Math.min(100, bar.resolved * 28)}%` }}
                                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                                  className="w-4 sm:w-5 rounded-t-md bg-[#68B68F] dark:bg-[#A7ECC5]/80 min-h-[8px]"
                                />
                              </div>
                              <span className={`mt-2 text-[10px] font-medium ${t.muted} group-hover:text-[#2E7D5B] dark:group-hover:text-[#58C48F] transition-colors`}>
                                {bar.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive Prompt Hint */}
                    {openFlagsCount > 0 && (
                      <div className={`pt-2 border-t ${t.border} flex items-center justify-between gap-2 text-[10px]`}>
                        <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>1 active flag on Launch Copy lowering Brand Health to 86%</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => navigateTab('review')}
                          className="font-semibold text-[#2E7D5B] dark:text-[#58C48F] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <span>Fix now</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 2: INTERACTIVE CONTENT REVIEW */}
              {activeTab === 'review' && (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3.5"
                >
                  <div className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b ${t.border}`}>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold font-serif">
                        Content Pre-Publish Review
                      </h2>
                      <p className={`text-[11px] ${t.muted}`}>
                        Edit copy below, run a live policy scan, and apply compliant fixes.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRunScan}
                      disabled={isScanning}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-bold shadow-xs cursor-pointer transition-all disabled:opacity-60 ${t.primaryBtn}`}
                    >
                      {isScanning ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Scanning...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Run AI Review</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                    {/* Left: Editable Draft Copy */}
                    <div className={`md:col-span-7 p-3.5 rounded-2xl border ${t.border} ${t.card} space-y-2.5`}>
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          Draft Editor
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setDraftText(INITIAL_DRAFT);
                              setIssueResolved(false);
                              setHasScanned(true);
                            }}
                            className={`px-2 py-0.5 rounded-md border ${t.border} ${t.muted} hover:text-[#2E7D5B] dark:hover:text-[#A7ECC5] cursor-pointer`}
                          >
                            Reset Copy
                          </button>
                        </div>
                      </div>

                      {/* Highlighted Preview Strip */}
                      <div className={`p-2.5 rounded-xl border ${t.border} ${t.canvas} text-[11px] leading-relaxed`}>
                        {renderHighlightedDraft()}
                      </div>

                      {/* Live Editable Textarea */}
                      <textarea
                        rows={3}
                        value={draftText}
                        onChange={(e) => {
                          setDraftText(e.target.value);
                          setHasScanned(false);
                        }}
                        aria-label="Editable draft copy"
                        className={`w-full p-2.5 rounded-xl border ${t.border} ${t.input} text-[11px] ${t.text} focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F] resize-none`}
                      />

                      <div className={`flex items-center justify-between text-[10px] ${t.muted} pt-1`}>
                        <span className="inline-flex items-center gap-1">
                          <Globe className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>Target: {workspaceName}</span>
                        </span>
                        <span className="font-mono">{draftText.trim().split(/\s+/).filter(Boolean).length} words</span>
                      </div>
                    </div>

                    {/* Right: HIGH SEVERITY Issue Card */}
                    <div className={`md:col-span-5 p-3.5 rounded-2xl border ${t.border} ${t.card} flex flex-col justify-between space-y-2.5`}>
                      <div className={`flex items-center justify-between pb-2 border-b ${t.border}`}>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold font-serif">
                          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          <span>Detected Issues</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                          {openFlagsCount} Open
                        </span>
                      </div>

                      {openFlagsCount > 0 ? (
                        <div className={`p-3 rounded-xl border ${t.border} ${t.canvas} space-y-2.5`}>
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/25">
                              HIGH SEVERITY
                            </span>
                            <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${t.border} ${t.card}`}>
                              BR-014 v1
                            </span>
                          </div>

                          <div className="text-xs font-bold font-serif">
                            Unsupported performance claim
                          </div>

                          <div className="text-[10px] space-y-0.5">
                            <div className={`font-bold uppercase tracking-wider text-[9px] ${t.muted}`}>WHY</div>
                            <p className="leading-snug">Superlative claim with no linked evidence</p>
                          </div>

                          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
                            <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                              SUGGESTED FIX
                            </div>
                            <p className="text-[11px] font-medium leading-snug">
                              &ldquo;Designed for high-speed performance&rdquo;
                            </p>
                            <button
                              type="button"
                              onClick={handleApplyFix}
                              className={`w-full mt-1 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 ${t.primaryBtn}`}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Apply Fix</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2">
                          <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                          <div className="text-xs font-bold">Compliant &amp; Verified</div>
                          <p className={`text-[10px] ${t.muted}`}>
                            Zero open policy violations. Brand Health Index is now 100%.
                          </p>
                          <button
                            type="button"
                            onClick={() => navigateTab('overview')}
                            className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 underline cursor-pointer"
                          >
                            View Updated Overview →
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 3: INTERACTIVE BRAND RULES */}
              {activeTab === 'rules' && (
                <motion.div
                  key="rules"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3.5"
                >
                  <div className={`flex items-center justify-between pb-3 border-b ${t.border}`}>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold font-serif">Brand Rules Engine</h2>
                      <p className={`text-[11px] ${t.muted}`}>
                        Toggle active constraints or codify a new rule to see metrics update live.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold">
                      {activeRulesCount} Active
                    </span>
                  </div>

                  <form onSubmit={handleAddRule} className="flex gap-2">
                    <input
                      type="text"
                      value={newRuleTitle}
                      onChange={(e) => setNewRuleTitle(e.target.value)}
                      placeholder="Add a brand rule (e.g. Avoid unverified ROI percentages)..."
                      className={`flex-1 px-3 py-2 rounded-xl border ${t.border} ${t.input} text-[11px] ${t.text} focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F]`}
                    />
                    <button
                      type="submit"
                      className={`px-3 py-2 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${t.primaryBtn}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {rules.map((rule) => (
                      <div
                        key={rule.id}
                        className={`p-3 rounded-2xl border ${t.border} ${t.card} flex items-center justify-between gap-3`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-semibold">
                              {rule.code}
                            </span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                rule.severity === 'HIGH'
                                  ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {rule.severity}
                            </span>
                          </div>
                          <div className="text-xs font-semibold mt-1 truncate">{rule.title}</div>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={rule.active}
                          onClick={() => handleToggleRule(rule.id)}
                          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                            rule.active ? 'bg-[#2E7D5B] dark:bg-[#58C48F]' : 'bg-[#CFE4D8] dark:bg-[#1E382D]'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              rule.active ? 'translate-x-4' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 4: INTERACTIVE APPROVAL QUEUE */}
              {activeTab === 'approvals' && (
                <motion.div
                  key="approvals"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3.5"
                >
                  <div className={`flex items-center justify-between pb-3 border-b ${t.border}`}>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold font-serif">Approval Queue</h2>
                      <p className={`text-[11px] ${t.muted}`}>
                        Sign off or request revisions on pending website copy.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                      {pendingApprovalsCount} Pending
                    </span>
                  </div>

                  {approvals.filter((a) => a.status === 'IN_REVIEW').length === 0 ? (
                    <div className={`p-8 rounded-2xl border ${t.border} ${t.card} text-center space-y-2`}>
                      <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                      <div className="text-sm font-bold">Queue Cleared!</div>
                      <p className={`text-[11px] ${t.muted}`}>
                        All pending drafts have been reviewed. Your Overview KPIs are updated.
                      </p>
                    </div>
                  ) : (
                    approvals
                      .filter((a) => a.status === 'IN_REVIEW')
                      .map((item) => (
                        <div
                          key={item.id}
                          className={`p-4 rounded-2xl border ${t.border} ${t.card} space-y-3`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                              READY TO RELEASE
                            </span>
                            <span className={`text-[10px] ${t.muted}`}>{workspaceName}</span>
                          </div>
                          <div className="text-sm font-bold font-serif">{item.title}</div>
                          <p className={`p-3 rounded-xl border ${t.border} ${t.canvas} text-[11px] italic`}>
                            &ldquo;{item.excerpt}&rdquo;
                          </p>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleApprovalAction(item.id, 'REVISIONS')}
                              className={`px-3 py-1.5 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${t.secondaryBtn}`}
                            >
                              <XCircle className="w-3.5 h-3.5 text-rose-500" />
                              <span>Request Revisions</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApprovalAction(item.id, 'APPROVED')}
                              className={`px-3.5 py-1.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${t.primaryBtn}`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve &amp; Release</span>
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </motion.div>
              )}

              {/* TAB 5: INTERACTIVE FACT VAULT */}
              {activeTab === 'facts' && (
                <motion.div
                  key="facts"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3.5"
                >
                  <div className={`flex items-center justify-between pb-3 border-b ${t.border}`}>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold font-serif">Fact Vault Anchors</h2>
                      <p className={`text-[11px] ${t.muted}`}>
                        Approved metrics and certifications used to substantiate copy claims.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-bold">
                      {facts.length} Anchored
                    </span>
                  </div>

                  <form onSubmit={handleAddFact} className="flex gap-2">
                    <input
                      type="text"
                      value={newFactClaim}
                      onChange={(e) => setNewFactClaim(e.target.value)}
                      placeholder="Anchor a verified claim (e.g. ISO 27001 certified through 2027)..."
                      className={`flex-1 px-3 py-2 rounded-xl border ${t.border} ${t.input} text-[11px] ${t.text} focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F]`}
                    />
                    <button
                      type="submit"
                      className={`px-3 py-2 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${t.primaryBtn}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Anchor</span>
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {facts.map((fact) => (
                      <div
                        key={fact.id}
                        className={`p-3 rounded-2xl border ${t.border} ${t.card} space-y-1`}
                      >
                        <div className="text-xs font-bold leading-snug">&ldquo;{fact.claim}&rdquo;</div>
                        <div className={`text-[10px] ${t.muted} flex items-center gap-1.5`}>
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                          <span>Evidence: {fact.source}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TAB 6: INTERACTIVE WEBSITE SETTINGS */}
              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3.5"
                >
                  <div className={`flex items-center justify-between pb-3 border-b ${t.border}`}>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold font-serif">Website &amp; Brand Settings</h2>
                      <p className={`text-[11px] ${t.muted}`}>
                        Customize your workspace identity and compliance strictness live.
                      </p>
                    </div>
                  </div>

                  <div className={`p-4 rounded-2xl border ${t.border} ${t.card} space-y-3`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className={`text-[10px] font-bold uppercase tracking-wider ${t.muted}`}>
                          Workspace Name
                        </label>
                        <input
                          type="text"
                          value={workspaceName}
                          onChange={(e) => setWorkspaceName(e.target.value)}
                          className={`w-full px-3 py-2 rounded-xl border ${t.border} ${t.input} text-xs ${t.text} focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F]`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className={`text-[10px] font-bold uppercase tracking-wider ${t.muted}`}>
                          Primary Website URL
                        </label>
                        <input
                          type="text"
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          className={`w-full px-3 py-2 rounded-xl border ${t.border} ${t.input} text-xs ${t.text} focus:outline-none focus:ring-1 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F]`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className={`text-[10px] font-bold uppercase tracking-wider ${t.muted}`}>
                        Review Strictness
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['STRICT', 'BALANCED', 'ADVISORY'] as const).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => {
                              setStrictness(level);
                              showToast(`Strictness set to ${level}.`);
                            }}
                            className={`py-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-all ${
                              strictness === level
                                ? 'bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] border-transparent'
                                : `${t.input} ${t.border} ${t.text}`
                            }`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

export default DashboardPreview;
