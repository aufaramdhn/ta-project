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

export interface UsageStats {
  todayTokens: number;
  todayCostUsd: number;
  monthTokens: number;
  monthCostUsd: number;
}

/** Per docs/DEPLOYMENT_RUNBOOK.md section 8.3: deepseek-chat (V4-Flash) is $0.50/1M tokens. */
const COST_PER_1M_TOKENS_USD = 0.5;

/**
 * Per PRD_AI_Tugas_Akhir.md section 15 Phase 5 (cost monitoring dashboard).
 * Aggregated client-side over the caller's own rows (RLS-scoped) — dataset
 * size for a solo-developer/personal-use project doesn't warrant a
 * dedicated SQL aggregate function yet.
 */
export async function getUsageStats(supabase: SupabaseClient, userId: string): Promise<UsageStats> {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('generation_logs')
    .select('tokens_used, created_at')
    .eq('user_id', userId)
    .gte('created_at', startOfMonth.toISOString());

  if (error) throw error;

  let todayTokens = 0;
  let monthTokens = 0;
  for (const row of data ?? []) {
    const tokens = row.tokens_used ?? 0;
    monthTokens += tokens;
    if (new Date(row.created_at) >= startOfDay) todayTokens += tokens;
  }

  return {
    todayTokens,
    todayCostUsd: (todayTokens / 1_000_000) * COST_PER_1M_TOKENS_USD,
    monthTokens,
    monthCostUsd: (monthTokens / 1_000_000) * COST_PER_1M_TOKENS_USD,
  };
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

/**
 * Per PRD_AI_Tugas_Akhir.md section 15 Phase 5 (collaborative share link).
 * Generates a share_token on first share and reuses it on subsequent calls
 * (idempotent) rather than rotating it, so a previously-shared URL never
 * silently breaks after re-sharing the same log.
 */
export async function shareGenerationLog(supabase: SupabaseClient, logId: string): Promise<string> {
  const { data: existing, error: fetchError } = await supabase
    .from('generation_logs')
    .select('share_token')
    .eq('id', logId)
    .single();
  if (fetchError) throw fetchError;

  const shareToken = existing.share_token ?? crypto.randomUUID();

  const { error } = await supabase
    .from('generation_logs')
    .update({ is_shared: true, share_token: shareToken })
    .eq('id', logId);
  if (error) throw error;

  return shareToken;
}

export async function unshareGenerationLog(supabase: SupabaseClient, logId: string): Promise<void> {
  const { error } = await supabase.from('generation_logs').update({ is_shared: false }).eq('id', logId);
  if (error) throw error;
}

/** Public read via share_token — relies on the "Public can read shared logs" RLS policy (is_shared = true). */
export async function getSharedGenerationLog(
  supabase: SupabaseClient,
  shareToken: string,
): Promise<GenerationLogRow | null> {
  const { data, error } = await supabase
    .from('generation_logs')
    .select()
    .eq('share_token', shareToken)
    .eq('is_shared', true)
    .maybeSingle();

  if (error) throw error;
  return data as GenerationLogRow | null;
}
