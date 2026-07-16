import type { ReactNode } from 'react';
import { Typography } from '@/elements/Typography';

export interface AuthShellProps {
  children: ReactNode;
  title: string;
}

/** Minimal centered-card shell for auth screens — no sidebar/command bar chrome. */
export function AuthShell({ children, title }: AuthShellProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-base-50 px-6">
      <div className="w-full max-w-sm space-y-6 rounded-[var(--radius-lg)] border border-base-200 bg-base-100 p-8">
        <div className="space-y-1 text-center">
          <Typography variant="label" className="text-base-500">
            TA Assistant
          </Typography>
          <Typography variant="h2">{title}</Typography>
        </div>
        {children}
      </div>
    </div>
  );
}
