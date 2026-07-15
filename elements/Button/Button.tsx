import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost';
export type ButtonSize = 'compact' | 'standard' | 'large';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accent-500 text-white hover:bg-accent-600 active:bg-accent-700 disabled:bg-base-300 disabled:text-base-400',
  secondary: 'bg-transparent border border-base-300 text-base-700 hover:bg-base-100 active:bg-base-200 disabled:bg-base-200 disabled:text-base-300',
  tertiary: 'bg-transparent text-accent-500 hover:bg-accent-50 active:bg-accent-100 disabled:text-base-300',
  danger: 'bg-danger-500 text-white hover:bg-danger-700 active:bg-danger-700 disabled:bg-base-300 disabled:text-base-400',
  ghost: 'bg-transparent text-base-600 hover:bg-base-100 active:bg-base-200 disabled:text-base-300',
};

const sizeClasses: Record<ButtonSize, string> = {
  compact: 'h-8 px-3 text-label',
  standard: 'h-10 px-4 text-label',
  large: 'h-12 px-4 text-label',
};

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 6.1 (Button). */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'standard', isLoading = false, disabled, className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] font-medium uppercase tracking-[0.02em]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-200 focus-visible:ring-offset-2',
          'transition-colors disabled:cursor-not-allowed',
          variantClasses[variant],
          sizeClasses[size],
          isLoading && 'opacity-70',
          className,
        )}
        {...props}
      >
        {isLoading && (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
