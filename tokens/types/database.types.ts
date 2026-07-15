/**
 * Row shapes for the Supabase schema in supabase/migrations/ (PRD section 8.1).
 * Hand-written for now; replace with `supabase gen types typescript` output
 * once the project is linked to a live Supabase instance.
 */

import type { BabId, CitationStyle, DocumentType } from './domain.types';

export interface DocumentRow {
  id: string;
  title: string;
  description: string | null;
  file_path: string;
  file_type: DocumentType;
  bab_scope: BabId[] | null;
  faculty: string | null;
  department: string | null;
  citation_style: CitationStyle;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentChunkRow {
  id: string;
  document_id: string;
  content: string;
  embedding: number[];
  chunk_index: number;
  bab_tag: BabId | null;
  page_number: number | null;
  created_at: string;
}

export interface GenerationLogRow {
  id: string;
  user_id: string | null;
  bab: BabId;
  topic: string;
  generated_text: string;
  plagiarism_score_max: number | null;
  plagiarism_score_avg: number | null;
  tokens_used: number | null;
  model_used: string;
  created_at: string;
}

export interface ProfileRow {
  id: string;
  full_name: string | null;
  faculty: string | null;
  department: string | null;
  preferred_citation_style: CitationStyle;
  created_at: string;
  updated_at: string;
}

export interface MatchDocumentChunksRow {
  id: string;
  document_id: string;
  content: string;
  similarity: number;
}
