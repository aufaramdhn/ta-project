'use client';

import { useRouter } from 'next/navigation';
import { DashboardShell } from '@/shells/DashboardShell';
import { Typography } from '@/elements/Typography';
import { Button } from '@/elements/Button';
import { Skeleton } from '@/elements/Skeleton';
import { AuthGuard, useAuthStore, signOut } from '@/modules/auth';
import { useGenerationHistory } from '@/lib/hooks/useGenerationHistory';

const BAB_LABELS: Record<string, string> = {
  bab1: 'BAB 1',
  bab2: 'BAB 2',
  bab3: 'BAB 3',
  bab4: 'BAB 4',
  bab5: 'BAB 5',
  review: 'Review',
};

function SettingsContent() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: history, isLoading } = useGenerationHistory();

  async function handleSignOut() {
    await signOut();
    router.push('/');
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-base-200 bg-base-100 p-4">
        <Typography variant="bodySm" className="text-base-700">
          {user?.email}
        </Typography>
        <Button variant="secondary" size="compact" onClick={handleSignOut}>
          Keluar
        </Button>
      </div>

      <div className="space-y-3">
        <Typography variant="h3">Riwayat Generate</Typography>

        {isLoading && (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" radius="md" />
            <Skeleton className="h-12 w-full" radius="md" />
          </div>
        )}

        {!isLoading && !history?.length && (
          <Typography variant="bodySm" className="text-base-400">
            Belum ada riwayat generate.
          </Typography>
        )}

        {!isLoading && history?.length && (
          <ul className="space-y-2">
            {history.map((log) => (
              <li
                key={log.id}
                className="flex items-center justify-between rounded-[var(--radius-md)] border border-base-200 bg-base-100 p-4"
              >
                <div className="min-w-0">
                  <Typography variant="bodySm" className="truncate text-base-700">
                    {BAB_LABELS[log.bab] ?? log.bab} — {log.topic}
                  </Typography>
                  <Typography variant="bodyXs" className="text-base-500">
                    {new Date(log.created_at).toLocaleString('id-ID')} · {log.tokens_used ?? 0} tokens
                    {log.plagiarism_warning ? ' · Perlu ditinjau' : ''}
                  </Typography>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** Per PRD_AI_Tugas_Akhir.md section 15 Phase 4. */
export default function SettingsPage() {
  return (
    <DashboardShell activePath="/settings" pageTitle="Settings">
      <AuthGuard mode="redirect">
        <SettingsContent />
      </AuthGuard>
    </DashboardShell>
  );
}
