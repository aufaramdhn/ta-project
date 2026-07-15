import { cn } from '@/lib/utils/cn';

export interface SkeletonProps {
  className?: string;
  /** Matches the border radius of the element being replaced (radius-sm for text, radius-md for cards). */
  radius?: 'sm' | 'md';
}

/**
 * Per docs/DESIGN_SYSTEM_Dashboard.md section 6.1 (Skeleton) and 10.4
 * (Motion Preferences): shimmer disables under prefers-reduced-motion via
 * the motion-safe: variant, falling back to a static base-200 block.
 */
export function Skeleton({ className, radius = 'sm' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-base-200 motion-safe:animate-pulse',
        radius === 'sm' ? 'rounded-[var(--radius-sm)]' : 'rounded-[var(--radius-md)]',
        className,
      )}
    />
  );
}
