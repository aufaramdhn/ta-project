import { embedText as embedTextHuggingFace, embedTexts as embedTextsHuggingFace } from './huggingFaceClient';
import { embedText as embedTextEdge, embedTexts as embedTextsEdge } from './edgeFunctionClient';

/**
 * Single entry point the rest of the app should import from — never import
 * huggingFaceClient/edgeFunctionClient directly outside this file, so
 * switching providers stays a one-line env var change.
 *
 * Per PRD_AI_Tugas_Akhir.md section 15 Phase 5: "Migrate from Hugging Face
 * API to Supabase Edge Function with transformers.js (reduce external
 * dependency)". Both providers are implemented; Hugging Face stays the
 * default. `supabase functions deploy embed --use-api` (no local Docker
 * available in this environment) currently fails with a 500 from Supabase's
 * hosted bundler — root cause not yet diagnosed. Don't flip
 * EMBEDDING_PROVIDER to "edge-function" until a successful deploy is
 * confirmed and the function has been smoke-tested against a real request.
 */
const isEdgeFunctionEnabled = () => process.env.EMBEDDING_PROVIDER === 'edge-function';

export function embedText(text: string): Promise<number[]> {
  return isEdgeFunctionEnabled() ? embedTextEdge(text) : embedTextHuggingFace(text);
}

export function embedTexts(texts: string[]): Promise<number[][]> {
  return isEdgeFunctionEnabled() ? embedTextsEdge(texts) : embedTextsHuggingFace(texts);
}
