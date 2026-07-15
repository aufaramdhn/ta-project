import type { SupabaseClient } from '@supabase/supabase-js';
import type { GenerationPayload, GenerationResult, PlagiarismMetrics } from '@/tokens/types/domain.types';
import { callDeepseekChat } from '@/services/ai/deepseekClient';
import { buildSystemPrompt, buildUserPrompt } from '@/services/ai/promptBuilder';
import { postProcess } from '@/services/ai/postProcessor';
import { embedText } from '@/services/embedding/huggingFaceClient';
import { matchDocumentChunks } from '@/services/db/vectorQueries';

const RAG_MATCH_THRESHOLD = 0.7;
const RAG_MATCH_COUNT = 5;

/**
 * Retrieves up to 5 semantically similar chunks (PRD section 10.1 functional
 * requirement 4). RAG is supplementary: if embedding or retrieval fails (e.g.
 * Library is empty, HF token not configured), generation falls back to
 * ungrounded output rather than failing the whole request.
 */
async function retrieveContext(
  supabase: SupabaseClient,
  payload: GenerationPayload,
): Promise<string[]> {
  try {
    const queryText = [payload.topic, payload.additionalContext].filter(Boolean).join('\n');
    const queryEmbedding = await embedText(queryText);
    const matches = await matchDocumentChunks(supabase, {
      queryEmbedding,
      matchThreshold: RAG_MATCH_THRESHOLD,
      matchCount: RAG_MATCH_COUNT,
      babFilter: payload.bab,
      facultyFilter: payload.faculty,
    });
    return matches.map((m) => m.content);
  } catch {
    return [];
  }
}

/**
 * Per PRD_AI_Tugas_Akhir.md section 5.1 pipeline and 10.1 functional
 * requirements 4-9. Assumes `payload` already passed validateGenerationPayload
 * (done in app/api/generate/route.ts, the real Next.js route handler).
 *
 * The plagiarism engine (requirement 8) is not wired in yet — that lands in
 * Phase 3. Until then this returns a neutral plagiarism result rather than
 * fabricating one.
 */
export async function generateBab(supabase: SupabaseClient, payload: GenerationPayload): Promise<GenerationResult> {
  const retrievedChunks = await retrieveContext(supabase, payload);

  const systemPrompt = buildSystemPrompt({
    bab: payload.bab,
    topic: payload.topic,
    additionalContext: payload.additionalContext,
    retrievedChunks,
  });
  const userPrompt = buildUserPrompt(payload);

  const completion = await callDeepseekChat([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]);

  const generatedText = postProcess(completion.text);

  const plagiarismMetrics: PlagiarismMetrics = {
    maxSimilarity: 0,
    avgSimilarity: 0,
    warning: false,
    matches: [], // TODO(Phase 3): services/plagiarism/similarityEngine.ts
  };

  return {
    bab: payload.bab,
    generatedText,
    rawText: completion.text,
    plagiarismMetrics,
    contextUsed: retrievedChunks.length,
    tokensUsed: completion.tokensUsed,
    modelUsed: completion.modelUsed,
  };
}
