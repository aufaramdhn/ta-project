import type { ReviewPayload, ReviewResult } from '@/tokens/types/domain.types';
import { GENERAL_PERSONA, BAB_PROMPTS } from '@/services/ai/personaLibrary';
import { callDeepseekChat } from '@/services/ai/deepseekClient';
import { parseReviewResponse } from '@/services/ai/reviewResponseParser';

const RESPONSE_FORMAT_INSTRUCTIONS = `
Format jawaban HARUS mengikuti struktur berikut persis:

KRITIK:
<kritik dalam paragraf akademik yang mengalir, tanpa bullet point>

SARAN PERBAIKAN:
<satu saran actionable per baris>

SEVERITAS: <angka 1-10, seberapa serius kelemahan yang ditemukan>`;

function buildReviewUserPrompt(payload: ReviewPayload): string {
  const parts = [`Dokumen yang direview (BAB: ${payload.bab}):\n${payload.documentText}`];
  if (payload.focusAreas?.length) {
    parts.push(`Fokus area review: ${payload.focusAreas.join(', ')}`);
  }
  return parts.join('\n\n');
}

/**
 * Per PRD_AI_Tugas_Akhir.md section 10.2 functional requirements 4-6: uses
 * DeepSeek reasoning mode (deepseek-reasoner) with the "Dosen Penguji Kritis"
 * persona, same anti-AI post-processing pipeline as the generator.
 */
export async function reviewDocument(payload: ReviewPayload): Promise<ReviewResult> {
  const systemPrompt = `${GENERAL_PERSONA}\n\n---\n\n${BAB_PROMPTS.review}\n\n${RESPONSE_FORMAT_INSTRUCTIONS}`;
  const userPrompt = buildReviewUserPrompt(payload);

  const completion = await callDeepseekChat(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    { model: 'deepseek-reasoner' },
  );

  return parseReviewResponse(completion.text);
}
