import * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'default' | 'lg';
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#F47745] hover:bg-[#E26432] text-white shadow-sm',
  secondary:
    'bg-[#11212D] hover:bg-[#253745] dark:bg-[#CCD0CE] dark:text-[#06141B] dark:hover:bg-white text-white shadow-sm',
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
        className={`inline-flex items-center justify-center gap-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2 ${sizeClass} ${VARIANT_CLASSES[variant]} ${className}`}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
