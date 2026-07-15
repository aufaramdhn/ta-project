import { cn } from '@/lib/utils/cn';

export interface SpinnerProps {
  size?: 'inline' | 'page';
  className?: string;
  'aria-label'?: string;
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 6.1 (Spinner). */
export function Spinner({ size = 'inline', className, 'aria-label': ariaLabel = 'Memuat' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={ariaLabel}
      className={cn(
        'inline-block motion-safe:animate-spin rounded-full border-2 border-current border-t-transparent text-accent-500',
        size === 'inline' ? 'h-4 w-4' : 'h-8 w-8',
        className,
      )}
    />
  );
}
