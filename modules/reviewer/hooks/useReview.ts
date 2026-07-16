import { useMutation } from '@tanstack/react-query';
import type { ReviewPayload, ReviewResult } from '@/tokens/types/domain.types';
import type { ApiResponse } from '@/tokens/types/api.types';
import { useReviewerStore } from '@/modules/reviewer/stores/reviewerStore';
import { useToastStore } from '@/blocks/Toast';

async function postReview(payload: ReviewPayload): Promise<ReviewResult> {
  const response = await fetch('/api/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const body = (await response.json()) as ApiResponse<ReviewResult>;
  if (!body.success) throw new Error(body.error.message);
  return body.data;
}

/** Per PRD_AI_Tugas_Akhir.md section 11.2: review mutation wired into reviewerStore. */
export function useReview() {
  const startReview = useReviewerStore((s) => s.startReview);
  const setResult = useReviewerStore((s) => s.setResult);
  const setError = useReviewerStore((s) => s.setError);

  return useMutation({
    mutationFn: (payload: ReviewPayload) => {
      startReview();
      return postReview(payload);
    },
    onSuccess: setResult,
    onError: (error: Error) => {
      setError(error.message);
      useToastStore.getState().show(error.message, 'error');
    },
  });
}
