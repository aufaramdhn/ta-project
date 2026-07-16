import type { SupabaseClient } from '@supabase/supabase-js';
import type { GenerationLogRow } from '@/tokens/types/database.types';
import type { GenerationPayload, GenerationResult } from '@/tokens/types/domain.types';

/** RLS ("Users read own logs") limits results to the caller's own history. */
export async function listGenerationLogs(supabase: SupabaseClient, limit = 20): Promise<GenerationLogRow[]> {
  const { data, error } = await supabase
    .from('generation_logs')
    .select()
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data as GenerationLogRow[];
}

/**
 * Persists a completed generation for history/analytics (PRD section 15
 * Phase 4: "generation history screen"). RLS ("Users insert own logs")
 * requires auth.uid() = user_id, so this only ever succeeds for an
 * authenticated caller — anonymous generations are intentionally not logged.
 */
export async function insertGenerationLog(
  supabase: SupabaseClient,
  userId: string,
  payload: GenerationPayload,
  result: GenerationResult,
): Promise<void> {
  const { error } = await supabase.from('generation_logs').insert({
    user_id: userId,
    bab: payload.bab,
    topic: payload.topic,
    additional_context: payload.additionalContext || null,
    faculty: payload.faculty ?? null,
    department: payload.department ?? null,
    citation_style: payload.citationStyle ?? 'apa',
    generated_text: result.generatedText,
    raw_response: result.rawText,
    plagiarism_max_similarity: result.plagiarismMetrics.maxSimilarity,
    plagiarism_avg_similarity: result.plagiarismMetrics.avgSimilarity,
    plagiarism_warning: result.plagiarismMetrics.warning,
    tokens_used: result.tokensUsed,
    model_used: result.modelUsed,
  });

  if (error) throw error;
}
