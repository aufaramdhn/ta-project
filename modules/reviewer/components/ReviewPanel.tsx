import { Typography } from '@/elements/Typography';
import { Skeleton } from '@/elements/Skeleton';
import { CommentList } from './CommentList';
import type { ReviewResult } from '@/tokens/types/domain.types';

export interface ReviewPanelProps {
  result: ReviewResult | null;
  isReviewing: boolean;
}

function severityLabel(score: number): string {
  if (score <= 3) return 'Ringan';
  if (score <= 6) return 'Sedang';
  return 'Serius';
}

/** Per PRD_AI_Tugas_Akhir.md section 10.2 functional requirement 7. */
export function ReviewPanel({ result, isReviewing }: ReviewPanelProps) {
  if (isReviewing) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (!result) {
    return (
      <Typography variant="bodySm" className="text-base-400">
        Hasil review akan muncul di sini.
      </Typography>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Typography variant="bodyXs" className="text-base-500">
          Tingkat Kelemahan:
        </Typography>
        <Typography variant="bodySm" className="font-semibold text-base-700">
          {severityLabel(result.severityScore)} ({result.severityScore}/10)
        </Typography>
      </div>

      <article aria-label="Kritik review" className="max-w-[70ch] text-body-lg leading-[1.8] text-base-700">
        {result.critiqueText.split(/\n\n+/).filter(Boolean).map((paragraph, index) => (
          <p key={index} className="indent-[2em] mb-[1.5em] last:mb-0">
            {paragraph}
          </p>
        ))}
      </article>

      <CommentList suggestedChanges={result.suggestedChanges} />
    </div>
  );
}
