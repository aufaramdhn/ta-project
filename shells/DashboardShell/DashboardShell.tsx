import type { ReactNode } from 'react';
import { FileText, MessageSquareText, Library, Settings } from 'lucide-react';
import { SidebarItem } from '@/blocks/SidebarItem';
import { Typography } from '@/elements/Typography';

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
 * Three-zone dashboard layout per docs/DESIGN_SYSTEM_Dashboard.md section 5:
 * fixed Sidebar, sticky Command Bar, scrollable Workspace.
 */
export function DashboardShell({ children, activePath, pageTitle, actions }: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-base-50">
      <aside className="fixed inset-y-0 left-0 z-(--z-sidebar) w-64 border-r border-base-200 bg-base-100">
        <div className="flex h-14 items-center px-4">
          <Typography variant="label" className="text-base-500">
            TA Assistant
          </Typography>
        </div>
        <nav className="flex flex-col divide-y divide-base-200">
          {NAV_ITEMS.map((item) => (
            <SidebarItem key={item.href} {...item} isActive={activePath.startsWith(item.href)} />
          ))}
        </nav>
      </aside>

      <div className="ml-64 flex min-h-screen flex-col">
        <header className="sticky top-0 z-(--z-sticky) flex h-14 items-center justify-between border-b border-base-200 bg-base-50 px-6">
          <Typography variant="h4" className="text-base-800">
            {pageTitle}
          </Typography>
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </header>

        <main className="flex-1 overflow-y-auto p-10">{children}</main>
      </div>
    </div>
  );
}
