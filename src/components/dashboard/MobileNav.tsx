'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Shield, ArrowLeft } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { DASHBOARD_NAV_GROUPS } from './navConfig';

interface MobileNavProps {
  workspaceName?: string;
  pendingCount?: number;
}

export function MobileNav({
  workspaceName = 'My Workspace',
  pendingCount = 0,
}: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isItemActive = (href: string) => {
    if (href.includes('#')) return false;
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="md:hidden flex items-center justify-between h-14 px-4 bg-[var(--card)] border-b border-[var(--border)] sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open navigation menu"
              className="w-9 h-9 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text)] hover:bg-[var(--background)] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </SheetTrigger>

          <SheetContent side="left" className="p-0 flex flex-col justify-between">
            <div className="flex flex-col flex-1 min-h-0">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#11212D] dark:bg-[#06141B] border border-[#253745] text-[#CCD0CE] flex items-center justify-center">
                    <Shield className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <span>Markwise</span>
                </SheetTitle>

                {/* Workspace Name & Health Badge */}
                <div className="mt-3 pt-3 border-t border-[var(--border)] space-y-1.5">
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
              </SheetHeader>

              {/* Grouped Navigation */}
              <nav
                aria-label="Mobile Dashboard Navigation"
                className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
              >
                {DASHBOARD_NAV_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-1">
                    <div className="px-2.5 pb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {group.label}
                    </div>
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = isItemActive(item.href);

                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                              active
                                ? 'bg-[#5B7C67] text-white shadow-xs'
                                : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)]'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0 stroke-[2]" />
                            <span>{item.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>
            </div>

            <div className="p-3 border-t border-[var(--border)]">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Exit to Home</span>
              </Link>
            </div>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex items-center gap-2 text-[var(--text)]">
          <div className="w-7 h-7 rounded-lg bg-[#11212D] dark:bg-[#06141B] border border-[#253745] text-[#CCD0CE] flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <span className="text-base font-bold font-serif">Markwise</span>
        </Link>
      </div>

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
  );
}

export default MobileNav;
