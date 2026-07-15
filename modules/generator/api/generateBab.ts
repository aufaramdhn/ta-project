import type { GenerationPayload, GenerationResult, PlagiarismMetrics } from '@/tokens/types/domain.types';
import { callDeepseekChat } from '@/services/ai/deepseekClient';
import { buildSystemPrompt, buildUserPrompt } from '@/services/ai/promptBuilder';
import { postProcess } from '@/services/ai/postProcessor';

/**
 * Per PRD_AI_Tugas_Akhir.md section 5.1 pipeline and 10.1 functional
 * requirements 4-9. Assumes `payload` already passed validateGenerationPayload
 * (done in app/api/generate/route.ts, the real Next.js route handler).
 *
 * RAG context retrieval (requirement 4) and the plagiarism engine
 * (requirement 8) are not wired in yet — those land in Phase 2 and Phase 3
 * of the roadmap. Until then this returns an empty context and a neutral
 * plagiarism result rather than fabricating either.
 */
export async function generateBab(payload: GenerationPayload): Promise<GenerationResult> {
  const systemPrompt = buildSystemPrompt({
    bab: payload.bab,
    topic: payload.topic,
    additionalContext: payload.additionalContext,
    // retrievedChunks / fewShotExamples: wired in during Phase 2 (RAG).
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
    contextUsed: 0,
    tokensUsed: completion.tokensUsed,
    modelUsed: completion.modelUsed,
  };
}
