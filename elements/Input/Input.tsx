import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 6.1 (Input / TextArea). */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ hasError = false, className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          // text-body-lg (16px) below sm to prevent iOS zoom-on-focus (section 9.2); text-body (15px) at sm+.
          'h-10 w-full rounded-[var(--radius-sm)] border bg-white px-3 text-body-lg text-base-700 placeholder:text-base-400 sm:text-body',
          'focus:outline-none focus:border-accent-500 focus:shadow-[var(--shadow-inner)]',
          hasError ? 'border-danger-500 bg-danger-50' : 'border-base-300',
          className,
        )}
        aria-invalid={hasError}
        {...props}
      />
    );
  },
);

Input.displayName = 'Input';
