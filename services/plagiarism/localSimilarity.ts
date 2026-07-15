import type { SupabaseClient } from '@supabase/supabase-js';
import type { BabId, PlagiarismMetrics } from '@/tokens/types/domain.types';
import { embedText } from '@/services/embedding/huggingFaceClient';
import { matchDocumentChunks } from '@/services/db/vectorQueries';
import { classifySeverity } from './similarityEngine';

const LOCAL_CHECK_MATCH_COUNT = 10;
const TOP_MATCHES_SHOWN = 3;

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Per PRD_AI_Tugas_Akhir.md section 10.4 point 1: compares the generated
 * text against the vector database via cosine similarity, using the same
 * match_document_chunks RPC as RAG retrieval (SQL already computes cosine
 * distance — no need to duplicate that in JS).
 *
 * Supplementary like RAG retrieval: if embedding/retrieval fails, returns a
 * neutral (unflagged) result rather than failing the whole generation request.
 */
export async function checkLocalPlagiarism(
  supabase: SupabaseClient,
  generatedText: string,
  bab: BabId,
): Promise<PlagiarismMetrics> {
  try {
    const embedding = await embedText(generatedText);
    const matches = await matchDocumentChunks(supabase, {
      queryEmbedding: embedding,
      matchThreshold: 0,
      matchCount: LOCAL_CHECK_MATCH_COUNT,
      babFilter: bab,
    });

    if (matches.length === 0) {
      return { maxSimilarity: 0, avgSimilarity: 0, warning: false, matches: [] };
    }

    const similarities = matches.map((m) => m.similarity * 100);
    const maxSimilarity = round(Math.max(...similarities));
    const avgSimilarity = round(similarities.reduce((sum, s) => sum + s, 0) / similarities.length);

    return {
      maxSimilarity,
      avgSimilarity,
      warning: classifySeverity(maxSimilarity) !== 'safe',
      matches: matches.slice(0, TOP_MATCHES_SHOWN).map((m) => ({
        sourceText: m.content,
        similarityScore: round(m.similarity * 100),
        documentId: m.document_id,
      })),
    };
  } catch {
    return { maxSimilarity: 0, avgSimilarity: 0, warning: false, matches: [] };
  }
}
