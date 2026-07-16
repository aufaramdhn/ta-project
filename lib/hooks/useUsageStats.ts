'use client';

import { useQuery } from '@tanstack/react-query';
import { createBrowserSupabaseClient } from '@/services/db/supabaseClient';
import { getUsageStats } from '@/services/db/generationLogRepository';

/** Per PRD_AI_Tugas_Akhir.md section 15 Phase 5: cost monitoring dashboard. */
export function useUsageStats(userId: string | undefined) {
  return useQuery({
    queryKey: ['usage-stats', userId],
    queryFn: () => getUsageStats(createBrowserSupabaseClient(), userId!),
    enabled: Boolean(userId),
  });
}
