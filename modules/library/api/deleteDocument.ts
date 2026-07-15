import type { SupabaseClient } from '@supabase/supabase-js';
import { deleteDocument as deleteDocumentRow } from '@/services/db/documentRepository';

/** Removes the storage object first, then the row (chunks cascade via FK). */
export async function deleteDocumentAndFile(supabase: SupabaseClient, documentId: string): Promise<void> {
  const { data: doc, error: fetchError } = await supabase
    .from('documents')
    .select('file_path')
    .eq('id', documentId)
    .single();
  if (fetchError) throw fetchError;

  const { error: storageError } = await supabase.storage.from('documents').remove([doc.file_path as string]);
  if (storageError) throw storageError;

  await deleteDocumentRow(supabase, documentId);
}
