import { createServiceSupabaseClient } from '@/services/db/supabaseServerClient';
import { AiGatewayError } from '@/services/http/errorHandler';

/**
 * Calls the `embed` Supabase Edge Function (supabase/functions/embed/) —
 * the in-house replacement for services/embedding/huggingFaceClient.ts per
 * PRD_AI_Tugas_Akhir.md section 15 Phase 5. Not the active default yet; see
 * services/embedding/embeddingClient.ts for why.
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase.functions.invoke('embed', { body: { texts } });

  if (error) {
    throw new AiGatewayError(`Edge Function "embed" failed: ${error.message}`, 'EMBEDDING_ERROR');
  }

  return data as number[][];
}

export async function embedText(text: string): Promise<number[]> {
  const [embedding] = await embedTexts([text]);
  return embedding;
}
