import Link from 'next/link';
import type { ComponentType } from 'react';
import { cn } from '@/lib/utils/cn';

export interface SidebarItemProps {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  isActive?: boolean;
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 5.2 (Navigation Rail). */
export function SidebarItem({ href, label, icon: Icon, isActive = false }: SidebarItemProps) {
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex h-11 w-full items-center gap-3 border-l-[3px] px-4 text-body-sm transition-colors',
        isActive
          ? 'border-accent-500 bg-accent-50 text-base-800'
          : 'border-transparent text-base-600 hover:bg-base-200 hover:text-base-800',
      )}
    >
      <Icon className="h-4 w-4" aria-hidden={true} />
      {label}
    </Link>
  );
}
