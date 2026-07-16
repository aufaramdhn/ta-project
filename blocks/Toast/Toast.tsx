import { cn } from '@/lib/utils/cn';
import type { ToastItem } from './useToastStore';

const VARIANT_BORDER: Record<ToastItem['variant'], string> = {
  success: 'border-l-success-500',
  error: 'border-l-danger-500',
  info: 'border-l-accent-500',
};

export interface ToastProps {
  toast: ToastItem;
  onDismiss: () => void;
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 6.2 (Toast / Notification). */
export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div
      role="status"
      onClick={onDismiss}
      className={cn(
        'w-96 max-w-[24rem] cursor-pointer rounded-[var(--radius-md)] border-l-[3px] bg-base-800 p-4 text-body-sm text-base-50 shadow-[var(--shadow-lg)]',
        'motion-safe:animate-[toast-slide-in_0.3s_ease-out]',
        VARIANT_BORDER[toast.variant],
      )}
    >
      {toast.message}
    </div>
  );
}
