import React from 'react';
import { roleLabel, normalizeWorkspaceRole } from '@/lib/roles';

interface RoleBadgeProps {
  role: string;
  size?: 'sm' | 'md';
}

const ROLE_STYLES: Record<string, string> = {
  OWNER: 'bg-[#F59E0B]/10 text-[#F59E0B]',
  BRAND_REVIEWER: 'bg-[#10B981]/10 text-[#10B981]',
  LEGAL_REVIEWER: 'bg-[#F47745]/10 text-[#F47745]',
  CONTENT_CREATOR: 'bg-[#3B82F6]/10 text-[#3B82F6]',
  PUBLISHER: 'bg-[#8B5CF6]/10 text-[#8B5CF6]',
  VIEWER: 'bg-gray-500/10 text-gray-500',
};

export function RoleBadge({ role, size = 'sm' }: RoleBadgeProps) {
  const normalized = normalizeWorkspaceRole(role);
  const styleClass = ROLE_STYLES[normalized] ?? ROLE_STYLES.VIEWER;
  const sizeClass =
    size === 'md' ? 'px-2.5 py-1 text-sm' : 'px-2 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium whitespace-nowrap ${sizeClass} ${styleClass}`}
    >
      {roleLabel(normalized)}
    </span>
  );
}
