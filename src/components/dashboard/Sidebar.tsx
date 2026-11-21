'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  FileCheck2,
  BookOpen,
  Database,
  Settings,
  Shield,
  ArrowLeft,
  ClipboardCheck,
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Rules', href: '/dashboard/rules', icon: BookOpen },
  { name: 'Review', href: '/dashboard/review', icon: FileCheck2 },
  { name: 'Approvals', href: '/dashboard/approvals', icon: ClipboardCheck },
  { name: 'Facts', href: '/dashboard/facts', icon: Database },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  // Clear optimistic active highlight once navigation settles
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  // Proactively prefetch all dashboard tabs in background so switching feels instant
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const item of navItems) {
        if (item.href !== pathname) {
          router.prefetch(item.href);
        }
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [pathname, router]);

  const effectivePath = pendingHref || pathname;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-20 flex flex-col items-center justify-between py-6 bg-[var(--card)] border-r border-[var(--border)] transition-colors duration-150">
      {/* Brand Logo */}
      <div className="flex flex-col items-center gap-4">
        <Link
          href="/"
          prefetch={true}
          className="group relative flex items-center justify-center w-12 h-12 rounded-2xl bg-[#11212D] dark:bg-[#06141B] border border-[#253745] text-[#CCD0CE] shadow-md hover:shadow-lg transition-transform duration-150 hover:scale-105"
          title="Markwise Home"
        >
          <Shield className="w-6 h-6 stroke-[2.2] text-[#CCD0CE] group-hover:rotate-6 transition-transform" />
          <span className="sr-only">Markwise Home</span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex flex-col items-center gap-3 w-full px-3">
        {navItems.map((item) => {
          const isActive =
            item.href === '/dashboard'
              ? effectivePath === '/dashboard'
              : effectivePath.startsWith(item.href);
          const Icon = item.icon;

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
              className="relative group flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-150"
              title={item.name}
            >
              {/* Instant optimistic active indicator */}
              {isActive && (
                <motion.div
                  layoutId="active-pill"
                  className="absolute inset-0 rounded-xl bg-[#11212D]/10 dark:bg-[#253745] border border-[#11212D]/20 dark:border-[#4A5C6A] shadow-[0_0_15px_rgba(74,92,106,0.25)]"
                  transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                />
              )}

              {/* Icon */}
              <div
                className={`relative z-10 flex items-center justify-center transition-transform duration-150 group-hover:scale-110 active:scale-95 ${
                  isActive
                    ? 'text-[#11212D] dark:text-[#CCD0CE] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>

              {/* Left active vertical accent bar */}
              {isActive && (
                <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#11212D] dark:bg-[#CCD0CE] rounded-r-full shadow-[0_0_8px_rgba(155,168,171,0.45)]" />
              )}

              {/* Tooltip on hover */}
              <div className="absolute left-16 px-2.5 py-1 rounded-md bg-[#06141B] dark:bg-[#253745] text-[#CCD0CE] text-xs font-medium opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-100 shadow-lg whitespace-nowrap z-50 border border-[#253745] dark:border-[#4A5C6A]">
                {item.name}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Exit / Back to site at bottom */}
      <div className="flex flex-col items-center gap-3">
        <Link
          href="/"
          prefetch={true}
          className="group relative flex items-center justify-center w-11 h-11 rounded-xl text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)] transition-all duration-150"
          title="Return to Public Website"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2] transition-transform duration-150 group-hover:-translate-x-0.5" />
          <div className="absolute left-16 px-2.5 py-1 rounded-md bg-[#06141B] dark:bg-[#253745] text-[#CCD0CE] text-xs font-medium opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-100 shadow-lg whitespace-nowrap z-50 border border-[#253745] dark:border-[#4A5C6A]">
            Exit to Home
          </div>
        </Link>
      </div>
    </aside>
  );
}

export default Sidebar;
