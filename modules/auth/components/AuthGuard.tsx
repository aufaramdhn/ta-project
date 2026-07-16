'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { Spinner } from '@/elements/Spinner';
import { Typography } from '@/elements/Typography';
import { Button } from '@/elements/Button';

export interface AuthGuardProps {
  children: ReactNode;
  /**
   * 'redirect' (default): navigate to /login — use for a whole screen that
   * requires a session (e.g. a future admin page).
   * 'inline': render a small sign-in CTA in place of children instead of
   * navigating away — use when guarding one section of an otherwise-public
   * page (e.g. the upload form on /library, which stays browsable for everyone).
   */
  mode?: 'redirect' | 'inline';
}

/** Gates content behind an active session. See `mode` for the two guard styles. */
export function AuthGuard({ children, mode = 'redirect' }: AuthGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (mode === 'redirect' && !isLoading && !user) router.push('/login');
  }, [mode, isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="page" aria-label="Memeriksa sesi" />
      </div>
    );
  }

  if (!user) {
    if (mode === 'inline') {
      return (
        <div className="flex flex-col items-center gap-3 rounded-[var(--radius-md)] border border-base-200 bg-base-100 p-6 text-center">
          <Typography variant="bodySm" className="text-base-500">
            Masuk untuk mengakses fitur ini.
          </Typography>
          <Button variant="secondary" size="compact" onClick={() => router.push('/login')}>
            Masuk
          </Button>
        </div>
      );
    }

    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="page" aria-label="Mengalihkan ke halaman masuk" />
      </div>
    );
  }

  return <>{children}</>;
}
