'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { Typography } from '@/elements/Typography';
import { Button } from '@/elements/Button';
import type { PlagiarismMetrics } from '@/tokens/types/domain.types';

export interface PlagiarismPanelProps {
  metrics: PlagiarismMetrics;
}

function severityClasses(similarity: number) {
  if (similarity <= 40) return { border: 'border-success-500', text: 'text-success-700' };
  if (similarity <= 75) return { border: 'border-warning-500', text: 'text-warning-700' };
  return { border: 'border-danger-500', text: 'text-danger-700' };
}

/**
 * Per docs/DESIGN_SYSTEM_Dashboard.md section 6.2 (Metric Badge) and section
 * 4 (Progressive Disclosure) — matched snippets stay behind a toggle rather
 * than always-visible clutter.
 */
export function PlagiarismPanel({ metrics }: PlagiarismPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const { border, text } = severityClasses(metrics.maxSimilarity);

  return (
    <div aria-live="polite">
      <div className="flex items-center gap-2">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-full border-2', border, text)}>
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

        {metrics.matches.length > 0 && (
          <Button variant="ghost" size="compact" className="ml-2" onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Sembunyikan detail' : 'Lihat detail'}
          </Button>
        )}
      </div>

      {expanded && metrics.matches.length > 0 && (
        <ul className="mt-3 space-y-2">
          {metrics.matches.map((match, index) => (
            <li key={index} className="rounded-[var(--radius-sm)] border border-base-200 bg-base-50 p-3">
              <Typography variant="bodyXs" className="text-base-500">
                {match.similarityScore}% mirip
              </Typography>
              <Typography variant="bodySm" className="text-base-700 line-clamp-2">
                {match.sourceText}
              </Typography>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
