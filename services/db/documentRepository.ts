import type { SupabaseClient } from '@supabase/supabase-js';
import type { DocumentRow, DocumentChunkRow } from '@/tokens/types/database.types';
import type { BabId, CitationStyle, DocumentType } from '@/tokens/types/domain.types';
import type { ExtractedChunk } from '@/services/pdf/pdfExtractor';

export interface NewDocumentInput {
  title: string;
  description?: string;
  filePath: string;
  fileName: string;
  fileSizeBytes: number;
  fileHash: string;
  fileType: DocumentType;
  babScope: BabId[] | null;
  faculty?: string;
  department?: string;
  citationStyle?: CitationStyle;
  isPublic?: boolean;
  uploadedBy: string;
}

/** Per PRD_AI_Tugas_Akhir.md section 10.3. RLS enforces `uploaded_by = auth.uid()` on insert. */
export async function insertDocument(
  supabase: SupabaseClient,
  input: NewDocumentInput,
): Promise<DocumentRow> {
  const { data, error } = await supabase
    .from('documents')
    .insert({
      title: input.title,
      description: input.description ?? null,
      file_path: input.filePath,
      file_name: input.fileName,
      file_size_bytes: input.fileSizeBytes,
      file_hash: input.fileHash,
      file_type: input.fileType,
      bab_scope: input.babScope,
      faculty: input.faculty ?? null,
      department: input.department ?? null,
      citation_style: input.citationStyle ?? 'apa',
      is_public: input.isPublic ?? false,
      uploaded_by: input.uploadedBy,
    })
    .select()
    .single();

  if (error) throw error;
  return data as DocumentRow;
}

export async function insertDocumentChunks(
  supabase: SupabaseClient,
  documentId: string,
  chunks: ExtractedChunk[],
  embeddings: number[][],
): Promise<DocumentChunkRow[]> {
  const rows = chunks.map((chunk, i) => ({
    document_id: documentId,
    content: chunk.content,
    embedding: embeddings[i],
    chunk_index: chunk.chunkIndex,
    page_number: chunk.pageNumber,
    bab_tag: chunk.babTag,
    char_start: chunk.charStart,
    char_end: chunk.charEnd,
  }));

  const { data, error } = await supabase.from('document_chunks').insert(rows).select();
  if (error) throw error;
  return data as DocumentChunkRow[];
}

export interface ListDocumentsFilters {
  fileType?: DocumentType;
  bab?: BabId;
  faculty?: string;
}

export async function listDocuments(
  supabase: SupabaseClient,
  filters: ListDocumentsFilters = {},
): Promise<DocumentRow[]> {
  let query = supabase.from('documents').select().order('created_at', { ascending: false });

  if (filters.fileType) query = query.eq('file_type', filters.fileType);
  if (filters.faculty) query = query.eq('faculty', filters.faculty);
  if (filters.bab) query = query.contains('bab_scope', [filters.bab]);

  const { data, error } = await query;
  if (error) throw error;
  return data as DocumentRow[];
}

export async function deleteDocument(supabase: SupabaseClient, documentId: string): Promise<void> {
  const { error } = await supabase.from('documents').delete().eq('id', documentId);
  if (error) throw error;
}
