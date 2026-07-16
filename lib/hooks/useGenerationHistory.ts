'use client';

import { useQuery } from '@tanstack/react-query';
import { createBrowserSupabaseClient } from '@/services/db/supabaseClient';
import { listGenerationLogs } from '@/services/db/generationLogRepository';

/** Per PRD_AI_Tugas_Akhir.md section 15 Phase 4: generation history, read from Supabase. */
export function useGenerationHistory() {
  return useQuery({
    queryKey: ['generation-history'],
    queryFn: () => listGenerationLogs(createBrowserSupabaseClient()),
  });
}
