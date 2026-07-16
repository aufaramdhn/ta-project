'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { FileText, MessageSquareText, Library, Settings, Menu, X } from 'lucide-react';
import { SidebarItem } from '@/blocks/SidebarItem';
import { Typography } from '@/elements/Typography';
import { cn } from '@/lib/utils/cn';

export interface DashboardShellProps {
  children: ReactNode;
  activePath: string;
  pageTitle: string;
  actions?: ReactNode;
}

const NAV_ITEMS = [
  { href: '/generator', label: 'Generator', icon: FileText },
  { href: '/reviewer', label: 'Reviewer', icon: MessageSquareText },
  { href: '/library', label: 'Library', icon: Library },
  { href: '/settings', label: 'Settings', icon: Settings },
] as const;

/**
 * Three-zone dashboard layout per docs/DESIGN_SYSTEM_Dashboard.md section 5.
 * Below `lg` (section 9.1 "desktop" breakpoint), the sidebar collapses behind
 * a hamburger per section 9.2: slides in from the left with a backdrop.
 */
export function DashboardShell({ children, activePath, pageTitle, actions }: DashboardShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col divide-y divide-base-200">
      {NAV_ITEMS.map((item) => (
        <SidebarItem key={item.href} {...item} isActive={activePath.startsWith(item.href)} />
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-base-50">
      {/* Desktop sidebar (lg+) */}
      <aside className="fixed inset-y-0 left-0 z-(--z-sidebar) hidden w-64 border-r border-base-200 bg-base-100 lg:block">
        <div className="flex h-14 items-center px-4">
          <Typography variant="label" className="text-base-500">
            TA Assistant
          </Typography>
        </div>
        {nav}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-(--z-sidebar) lg:hidden">
          <div className="absolute inset-0 bg-base-900/50" onClick={() => setMobileNavOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-base-100">
            <div className="flex h-14 items-center justify-between px-4">
              <Typography variant="label" className="text-base-500">
                TA Assistant
              </Typography>
              <button onClick={() => setMobileNavOpen(false)} aria-label="Tutup menu">
                <X className="h-5 w-5 text-base-500" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className={cn('flex min-h-screen flex-col', 'lg:ml-64')}>
        <header className="sticky top-0 z-(--z-sticky) flex h-14 items-center justify-between border-b border-base-200 bg-base-50 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden"
              aria-label="Buka menu"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu className="h-5 w-5 text-base-600" />
            </button>
            <Typography variant="h4" className="text-base-800">
              {pageTitle}
            </Typography>
          </div>
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
