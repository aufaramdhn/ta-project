import { forwardRef } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 6.1 (Input / TextArea). Vertical resize only, min-height 8rem. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ hasError = false, className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'w-full min-h-32 resize-y rounded-[var(--radius-sm)] border bg-white px-4 py-3 text-body-lg text-base-700 placeholder:text-base-400',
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

TextArea.displayName = 'TextArea';
