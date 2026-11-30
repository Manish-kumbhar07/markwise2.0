import type React from 'react';
import type { WorkspaceRole } from '@/lib/roles';
import {
  LayoutDashboard,
  FileCheck2,
  ClipboardCheck,
  BookOpen,
  Database,
  Settings,
  CreditCard,
  FileText,
  ListChecks,
  ShieldAlert,
  Award,
  History,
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

/** Navigation is intentionally derived from server-validated role context. */
export function getDashboardNavGroups(role: WorkspaceRole): DashboardNavGroup[] {
  if (role === 'OWNER') {
    return [
      {
        label: 'WORK',
        items: [
          { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
          { name: 'My Drafts', href: '/dashboard?view=drafts', icon: FileText },
          { name: 'Review Queue', href: '/dashboard/queue', icon: ListChecks },
          { name: 'Content Review', href: '/dashboard/review', icon: FileCheck2 },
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
          { name: 'Certificates', href: '/dashboard/certificates', icon: Award },
          { name: 'Audit Log', href: '/dashboard/audit', icon: History },
          { name: 'Settings', href: '/dashboard/settings', icon: Settings },
          { name: 'Billing', href: '/dashboard/settings#billing', icon: CreditCard },
        ],
      },
    ];
  }

  if (role === 'CONTENT_CREATOR') {
    return [
      {
        label: 'WORK',
        items: [
          { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
          { name: 'My Drafts', href: '/dashboard?view=drafts', icon: FileText },
          { name: 'Content Review', href: '/dashboard/review', icon: FileCheck2 },
        ],
      },
      {
        label: 'KNOWLEDGE',
        items: [
          { name: 'Brand Rules', href: '/dashboard/rules', icon: BookOpen },
          { name: 'Fact Vault', href: '/dashboard/facts', icon: Database },
        ],
      },
    ];
  }

  if (role === 'BRAND_REVIEWER') {
    return [
      {
        label: 'WORK',
        items: [
          { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
          { name: 'Review Queue', href: '/dashboard/queue', icon: ListChecks },
          { name: 'All Content', href: '/dashboard/approvals', icon: ClipboardCheck },
        ],
      },
      {
        label: 'KNOWLEDGE',
        items: [
          { name: 'Brand Rules', href: '/dashboard/rules', icon: BookOpen },
          { name: 'Fact Vault', href: '/dashboard/facts', icon: Database },
        ],
      },
    ];
  }

  if (role === 'LEGAL_REVIEWER') {
    return [
      {
        label: 'WORK',
        items: [
          { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
          { name: 'Legal Queue', href: '/dashboard/queue', icon: ListChecks },
          { name: 'High-Risk Claims', href: '/dashboard/approvals', icon: ShieldAlert },
        ],
      },
      {
        label: 'KNOWLEDGE',
        items: [
          { name: 'Brand Rules', href: '/dashboard/rules', icon: BookOpen },
          { name: 'Fact Vault', href: '/dashboard/facts', icon: Database },
        ],
      },
    ];
  }

  if (role === 'PUBLISHER') {
    return [
      {
        label: 'WORK',
        items: [
          { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
          { name: 'Publish Queue', href: '/dashboard/review', icon: ClipboardCheck },
          { name: 'All Content', href: '/dashboard/review', icon: FileCheck2 },
        ],
      },
    ];
  }

  // VIEWER (safe read-only default)
  return [
    {
      label: 'WORK',
      items: [{ name: 'Overview', href: '/dashboard', icon: LayoutDashboard }],
    },
    {
      label: 'KNOWLEDGE',
      items: [
        { name: 'Brand Rules', href: '/dashboard/rules', icon: BookOpen },
        { name: 'Fact Vault', href: '/dashboard/facts', icon: Database },
      ],
    },
  ];
}
