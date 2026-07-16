'use client';

import { useState } from 'react';
import { Button } from '@/elements/Button';
import { Typography } from '@/elements/Typography';
import { Skeleton } from '@/elements/Skeleton';
import { PlagiarismPanel } from './PlagiarismPanel';
import { exportElementToPdf } from '@/services/pdf/pdfRenderer';
import type { GenerationResult } from '@/tokens/types/domain.types';

export interface OutputViewerProps {
  result: GenerationResult | null;
  isGenerating: boolean;
}

const OUTPUT_ELEMENT_ID = 'generator-output-article';

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 3.3: generated text reads as a document, not a chat bubble. */
export function OutputViewer({ result, isGenerating }: OutputViewerProps) {
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  async function handleCopy() {
    if (!result) return;
    await navigator.clipboard.writeText(result.generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleExport() {
    if (!result) return;
    setIsExporting(true);
    try {
      await exportElementToPdf(OUTPUT_ELEMENT_ID, `${result.bab}-generated.pdf`);
    } finally {
      setIsExporting(false);
    }
  }

  if (isGenerating) {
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
        Hasil generate akan muncul di sini.
      </Typography>
    );
  }

  const paragraphs = result.generatedText.split(/\n\n+/).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Typography variant="mono" className="text-base-400">
          {result.tokensUsed.toLocaleString('id-ID')} tokens
        </Typography>
        <div className="flex gap-2">
          <Button variant="secondary" size="compact" onClick={handleCopy}>
            {copied ? 'Tersalin' : 'Copy'}
          </Button>
          <Button variant="secondary" size="compact" isLoading={isExporting} onClick={handleExport}>
            Export PDF
          </Button>
        </div>
      </div>

      <PlagiarismPanel metrics={result.plagiarismMetrics} />

      <article
        id={OUTPUT_ELEMENT_ID}
        aria-label="Hasil generate"
        className="max-w-[70ch] text-body-lg leading-[1.8] text-base-700"
      >
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="indent-[2em] mb-[1.5em] last:mb-0">
            {paragraph}
          </p>
        ))}
      </article>
    </div>
  );
}
