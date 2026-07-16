'use client';

import { DashboardShell } from '@/shells/DashboardShell';
import { Button } from '@/elements/Button';
import { Typography } from '@/elements/Typography';
import { ReviewUploader, ReviewPanel, useReview, useReviewerStore } from '@/modules/reviewer';

const MIN_DOCUMENT_LENGTH = 200;

/** Per PRD_AI_Tugas_Akhir.md section 10.2. */
export default function ReviewerPage() {
  const selectedBab = useReviewerStore((s) => s.selectedBab);
  const documentText = useReviewerStore((s) => s.documentText);
  const focusAreas = useReviewerStore((s) => s.focusAreas);
  const result = useReviewerStore((s) => s.result);
  const isReviewing = useReviewerStore((s) => s.isReviewing);
  const error = useReviewerStore((s) => s.error);

  const { mutate: review } = useReview();

  const canReview = Boolean(selectedBab) && documentText.trim().length >= MIN_DOCUMENT_LENGTH && !isReviewing;

  function handleReview() {
    if (!selectedBab || !canReview) return;
    review({ documentText, bab: selectedBab, focusAreas });
  }

  return (
    <DashboardShell activePath="/reviewer" pageTitle="Reviewer">
      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 space-y-5 rounded-[var(--radius-md)] border border-base-200 bg-base-100 p-6 lg:w-96">
          <ReviewUploader />

          <Button
            variant="primary"
            size="large"
            className="w-full"
            isLoading={isReviewing}
            disabled={!canReview}
            onClick={handleReview}
          >
            Review
          </Button>

          {error && (
            <Typography variant="bodyXs" className="text-danger-500">
              {error}
            </Typography>
          )}
        </aside>

        <section className="min-w-0 flex-1">
          <ReviewPanel result={result} isReviewing={isReviewing} />
        </section>
      </div>
    </DashboardShell>
  );
}
