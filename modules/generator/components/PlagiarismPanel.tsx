import { cn } from '@/lib/utils/cn';
import { Typography } from '@/elements/Typography';
import type { PlagiarismMetrics } from '@/tokens/types/domain.types';

export interface PlagiarismPanelProps {
  metrics: PlagiarismMetrics;
}

function severityClasses(similarity: number) {
  if (similarity <= 40) return { border: 'border-success-500', text: 'text-success-700' };
  if (similarity <= 75) return { border: 'border-warning-500', text: 'text-warning-700' };
  return { border: 'border-danger-500', text: 'text-danger-700' };
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 6.2 (Metric Badge). Metrics are stubbed until Phase 3 (services/plagiarism). */
export function PlagiarismPanel({ metrics }: PlagiarismPanelProps) {
  const { border, text } = severityClasses(metrics.maxSimilarity);

  return (
    <div className="flex items-center gap-2" aria-live="polite">
      <div
        className={cn('flex h-10 w-10 items-center justify-center rounded-full border-2', border, text)}
      >
        <Typography variant="bodySm" className={cn('font-semibold', text)}>
          {metrics.maxSimilarity}%
        </Typography>
      </div>
      <div>
        <Typography variant="bodyXs" className="text-base-500">
          Max Similarity
        </Typography>
        <Typography variant="bodySm" className={cn('font-semibold', text)}>
          {metrics.warning ? 'Perlu Ditinjau' : 'Aman'}
        </Typography>
      </div>
    </div>
  );
}
