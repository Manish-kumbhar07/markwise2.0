import * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'default' | 'lg';
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:text-[#07130E] dark:hover:bg-[#7AD6A8] text-white shadow-sm',
  secondary:
    'bg-[#183529] hover:bg-[#256B4C] dark:bg-[#1E382D] dark:text-[#ECF4EF] dark:hover:bg-[#24523E] text-white shadow-sm',
  outline:
    'border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--background)] text-[var(--text)]',
  ghost:
    'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background)]',
  danger: 'bg-[var(--danger)] hover:opacity-90 text-white shadow-sm',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'default', type = 'button', ...props }, ref) => {
    const sizeClass =
      size === 'lg' ? 'px-6 py-3 text-base font-semibold h-12' : 'px-4 py-2 text-sm font-medium h-10';

    return (
      <button
        ref={ref}
        type={type}
        className={`inline-flex items-center justify-center gap-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] dark:focus-visible:ring-[#58C48F] focus-visible:ring-offset-2 ${sizeClass} ${VARIANT_CLASSES[variant]} ${className}`}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
