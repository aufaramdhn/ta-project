/**
 * Pure, framework-agnostic similarity math (Tier 1, section 7.2 classification
 * matrix). No network or database access — the actual vector search runs in
 * Postgres via match_document_chunks; this module is for math that doesn't
 * need a database round-trip and for unit-testable severity classification.
 */

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export type PlagiarismSeverity = 'safe' | 'caution' | 'high_risk';

/** Per PRD_AI_Tugas_Akhir.md section 10.4 point 2 thresholds. */
export function classifySeverity(similarityPercent: number): PlagiarismSeverity {
  if (similarityPercent <= 40) return 'safe';
  if (similarityPercent <= 75) return 'caution';
  return 'high_risk';
}

/**
 * Extracts the N longest sentences from a text — per section 10.4 point 3,
 * used to pick search-worthy sentences for the (optional) web plagiarism
 * check. Longer sentences are less likely to false-positive on common phrasing.
 */
export function extractLongestSentences(text: string, count = 3): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .sort((a, b) => b.length - a.length)
    .slice(0, count);
}
