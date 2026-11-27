import * as React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';

export type BadgeVariant = 'danger' | 'warning' | 'info' | 'success' | 'neutral';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  showIcon?: boolean;
}

const BADGE_STYLES: Record<BadgeVariant, string> = {
  danger: 'bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/30',
  warning: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/30',
  info: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/30',
  success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
  neutral: 'bg-[var(--background)] text-[var(--text-muted)] border border-[var(--border)]',
};

export function Badge({
  variant = 'neutral',
  showIcon = true,
  className = '',
  children,
  ...props
}: BadgeProps) {
  const renderIcon = () => {
    if (!showIcon) return null;
    if (variant === 'danger') return <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />;
    if (variant === 'warning') return <AlertTriangle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />;
    if (variant === 'success') return <CheckCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />;
    if (variant === 'info') return <Info aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />;
    return null;
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${BADGE_STYLES[variant]} ${className}`}
      {...props}
    >
      {renderIcon()}
      <span>{children}</span>
    </span>
  );
}
