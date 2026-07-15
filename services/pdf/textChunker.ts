import type { BabId } from '@/tokens/types/domain.types';

/** Per docs/PRD_AI_Tugas_Akhir.md Appendix C: 1000-char chunks, 200-char overlap. */
const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;

export interface TextChunk {
  content: string;
  chunkIndex: number;
  charStart: number;
  charEnd: number;
}

/** Pure, framework-agnostic chunking (Tier 1, section 7.1) — no PDF/IO dependency. */
export function chunkText(text: string, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP): TextChunk[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const chunks: TextChunk[] = [];
  const step = chunkSize - overlap;
  let chunkIndex = 0;

  for (let start = 0; start < trimmed.length; start += step) {
    const end = Math.min(start + chunkSize, trimmed.length);
    chunks.push({
      content: trimmed.slice(start, end),
      chunkIndex: chunkIndex++,
      charStart: start,
      charEnd: end,
    });
    if (end === trimmed.length) break;
  }

  return chunks;
}

const BAB_HEADING_PATTERNS: [RegExp, BabId][] = [
  [/\bBAB\s*I\b(?!I)|\bBAB\s*1\b|\b1\.\s*PENDAHULUAN/i, 'bab1'],
  [/\bBAB\s*II\b(?!I)|\bBAB\s*2\b|\b2\.\s*TINJAUAN\s*PUSTAKA/i, 'bab2'],
  [/\bBAB\s*III\b|\bBAB\s*3\b|\b3\.\s*METODOLOGI/i, 'bab3'],
  [/\bBAB\s*IV\b|\bBAB\s*4\b|\b4\.\s*HASIL/i, 'bab4'],
  [/\bBAB\s*V\b|\bBAB\s*5\b|\b5\.\s*KESIMPULAN/i, 'bab5'],
];

/**
 * Heading-detection heuristic per Appendix C ("text under 'BAB I' or
 * '1. PENDAHULUAN' is tagged bab1"). Best-effort — falls back to null when
 * no heading is found in the chunk, leaving it untagged rather than guessing.
 */
export function detectBabTag(chunkContent: string): BabId | null {
  for (const [pattern, bab] of BAB_HEADING_PATTERNS) {
    if (pattern.test(chunkContent)) return bab;
  }
  return null;
}
