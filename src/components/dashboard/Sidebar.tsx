'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { DASHBOARD_NAV_GROUPS } from './navConfig';

interface SidebarProps {
  workspaceName?: string;
  pendingCount?: number;
}

export function Sidebar({
  workspaceName = 'My Workspace',
  pendingCount = 0,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    const timer = setTimeout(() => {
      for (const group of DASHBOARD_NAV_GROUPS) {
        for (const item of group.items) {
          const cleanHref = item.href.split('#')[0];
          if (cleanHref !== pathname) {
            router.prefetch(cleanHref);
          }
        }
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [pathname, router]);

  const effectivePath = pendingHref || pathname;

  const isItemActive = (href: string) => {
    if (href.includes('#')) {
      return effectivePath === href;
    }
    if (href === '/dashboard') {
      return effectivePath === '/dashboard';
    }
    return effectivePath === href || effectivePath.startsWith(`${href}/`);
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 64 : 240 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="hidden md:flex flex-col justify-between shrink-0 sticky top-0 h-screen z-40 bg-[var(--card)] border-r border-[var(--border)] overflow-hidden select-none"
    >
      <div className="flex flex-col min-h-0 flex-1">
        {/* Top Row: Brand Logo + Collapse Toggle */}
        <div
          className={`flex items-center h-16 px-3 border-b border-[var(--border)] ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!isCollapsed && (
            <Link
              href="/"
              prefetch={true}
              className="flex items-center gap-2.5 text-[var(--text)] min-w-0 group"
            >
              <div className="w-8 h-8 rounded-xl bg-[#11212D] dark:bg-[#06141B] border border-[#253745] text-[#CCD0CE] flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="text-lg font-bold tracking-tight font-serif truncate">
                Markwise
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)] transition-colors cursor-pointer shrink-0"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Workspace Name & Health Status Badge */}
        <div className="px-3 py-3 border-b border-[var(--border)]">
          {isCollapsed ? (
            <div
              className="flex justify-center"
              title={`${workspaceName} — ${
                pendingCount > 0 ? `${pendingCount} Pending` : 'Healthy'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  pendingCount > 0 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[var(--text)] truncate">
                {workspaceName}
              </div>
              <div>
                {pendingCount > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    ⚠️ {pendingCount} Pending
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    ● Healthy
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Grouped Navigation */}
        <nav
          aria-label="Dashboard Navigation"
          className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5"
        >
          {DASHBOARD_NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    className="px-2.5 pb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    {group.label}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item.href);

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      prefetch={true}
                      onClick={() => {
                        if (item.href !== pathname) {
                          setPendingHref(item.href);
                        }
                      }}
                      title={isCollapsed ? item.name : undefined}
                      className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition-colors ${
                        isCollapsed ? 'justify-center' : ''
                      } ${
                        active
                          ? 'bg-[#5B7C67] text-white shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 stroke-[2]" />
                      {!isCollapsed && (
                        <span className="truncate">{item.name}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Exit to Home */}
      <div className="p-2.5 border-t border-[var(--border)]">
        <Link
          href="/"
          prefetch={true}
          title="Exit to Home"
          className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)] transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span className="truncate">Exit to Home</span>}
        </Link>
      </div>
    </motion.aside>
  );
}

export default Sidebar;
