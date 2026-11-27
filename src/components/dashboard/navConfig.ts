import type React from 'react';
import {
  LayoutDashboard,
  FileCheck2,
  ClipboardCheck,
  BookOpen,
  Database,
  Settings,
  CreditCard,
} from 'lucide-react';

export interface DashboardNavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface DashboardNavGroup {
  label: string;
  items: DashboardNavItem[];
}

export const DASHBOARD_NAV_GROUPS: DashboardNavGroup[] = [
  {
    label: 'WORK',
    items: [
      { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Review', href: '/dashboard/review', icon: FileCheck2 },
      { name: 'Approvals', href: '/dashboard/approvals', icon: ClipboardCheck },
    ],
  },
  {
    label: 'KNOWLEDGE',
    items: [
      { name: 'Brand Rules', href: '/dashboard/rules', icon: BookOpen },
      { name: 'Fact Vault', href: '/dashboard/facts', icon: Database },
    ],
  },
  {
    label: 'ADMIN',
    items: [
      { name: 'Settings', href: '/dashboard/settings', icon: Settings },
      { name: 'Billing', href: '/dashboard/settings#billing', icon: CreditCard },
    ],
  },
];
