import type { SupabaseClient } from '@supabase/supabase-js';
import type { MatchDocumentChunksRow } from '@/tokens/types/database.types';
import type { BabId, DocumentType } from '@/tokens/types/domain.types';

export interface MatchDocumentChunksParams {
  queryEmbedding: number[];
  matchThreshold?: number;
  matchCount?: number;
  babFilter?: BabId;
  facultyFilter?: string;
  documentTypeFilter?: DocumentType;
}

/**
 * Wraps the `match_document_chunks` RPC (SECURITY DEFINER, per
 * supabase/migrations/20260715000009_create_functions.sql) — the RAG
 * retrieval step in PRD_AI_Tugas_Akhir.md section 5.1.
 */
export async function matchDocumentChunks(
  supabase: SupabaseClient,
  params: MatchDocumentChunksParams,
): Promise<MatchDocumentChunksRow[]> {
  const { data, error } = await supabase.rpc('match_document_chunks', {
    query_embedding: params.queryEmbedding,
    match_threshold: params.matchThreshold ?? 0.7,
    match_count: params.matchCount ?? 5,
    bab_filter: params.babFilter ?? null,
    faculty_filter: params.facultyFilter ?? null,
    document_type_filter: params.documentTypeFilter ?? null,
  });

  if (error) throw error;
  return data as MatchDocumentChunksRow[];
}
