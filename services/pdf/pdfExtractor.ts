import { PDFParse } from 'pdf-parse';
import { chunkText, detectBabTag, type TextChunk } from './textChunker';
import type { BabId } from '@/tokens/types/domain.types';

export interface ExtractedChunk extends TextChunk {
  pageNumber: number | null;
  babTag: BabId | null;
}

interface PageOffset {
  pageNumber: number;
  start: number;
  end: number;
}

function pageForOffset(offsets: PageOffset[], charStart: number): number | null {
  const page = offsets.find((p) => charStart >= p.start && charStart < p.end);
  return page?.pageNumber ?? null;
}

/**
 * Extracts text from a PDF buffer and splits it into tagged, page-mapped
 * chunks ready for embedding. Per PRD_AI_Tugas_Akhir.md section 10.3 and
 * Appendix C.
 */
export async function extractAndChunkPdf(buffer: Buffer): Promise<ExtractedChunk[]> {
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();

    const offsets: PageOffset[] = [];
    let cursor = 0;
    let fullText = '';
    for (const page of result.pages) {
      const start = cursor;
      fullText += page.text + '\n';
      cursor = fullText.length;
      offsets.push({ pageNumber: page.num, start, end: cursor });
    }

    return chunkText(fullText).map((chunk) => ({
      ...chunk,
      pageNumber: pageForOffset(offsets, chunk.charStart),
      babTag: detectBabTag(chunk.content),
    }));
  } finally {
    await parser.destroy();
  }
}
