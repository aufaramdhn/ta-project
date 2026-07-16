'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBrowserSupabaseClient } from '@/services/db/supabaseClient';
import { shareGenerationLog } from '@/services/db/generationLogRepository';
import { useToastStore } from '@/blocks/Toast';

/** Per PRD_AI_Tugas_Akhir.md section 15 Phase 5: share link to a generated draft. */
export function useShareGeneration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (logId: string) => shareGenerationLog(createBrowserSupabaseClient(), logId),
    onSuccess: async (shareToken) => {
      const url = `${window.location.origin}/share/${shareToken}`;
      await navigator.clipboard.writeText(url);
      useToastStore.getState().show('Link berhasil disalin ke clipboard.', 'success');
      queryClient.invalidateQueries({ queryKey: ['generation-history'] });
    },
    onError: (error: Error) => {
      useToastStore.getState().show(error.message, 'error');
    },
  });
}
