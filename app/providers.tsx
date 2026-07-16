'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from '@/modules/auth';
import { ToastContainer } from '@/blocks/Toast';
import { OfflineBanner } from '@/blocks/OfflineBanner';

function AuthSync() {
  useAuth();
  return null;
}

/**
 * Wraps the app in a React Query client per PRD_AI_Tugas_Akhir.md section 11.2
 * (server state: document list fetching, generation/review mutations).
 * Zustand needs no provider — each module owns its store directly (section 11.1),
 * but authStore is synced globally here so any screen can read the session.
 */
export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthSync />
      <OfflineBanner />
      {children}
      <ToastContainer />
    </QueryClientProvider>
  );
}
