import type { BabId, GenerationPayload, ReviewPayload } from '@/tokens/types/domain.types';

const VALID_BAB_IDS: BabId[] = ['bab1', 'bab2', 'bab3', 'bab4', 'bab5', 'review'];
const MIN_TOPIC_LENGTH = 10;
const MIN_REVIEW_TEXT_LENGTH = 200;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/** Per PRD_AI_Tugas_Akhir.md section 10.1 functional requirements 1-3. */
export function validateGenerationPayload(payload: Partial<GenerationPayload>): ValidationResult {
  const errors: string[] = [];

  if (!payload.bab || !VALID_BAB_IDS.includes(payload.bab)) {
    errors.push(`bab must be one of: ${VALID_BAB_IDS.join(', ')}`);
  }

  if (!payload.topic || payload.topic.trim().length < MIN_TOPIC_LENGTH) {
    errors.push(`topic must be at least ${MIN_TOPIC_LENGTH} characters`);
  }

  return { valid: errors.length === 0, errors };
}

/** Per PRD_AI_Tugas_Akhir.md section 10.2 functional requirements 1-2. */
export function validateReviewPayload(payload: Partial<ReviewPayload>): ValidationResult {
  const errors: string[] = [];

  if (!payload.bab || !VALID_BAB_IDS.includes(payload.bab)) {
    errors.push(`bab must be one of: ${VALID_BAB_IDS.join(', ')}`);
  }

  if (!payload.documentText || payload.documentText.trim().length < MIN_REVIEW_TEXT_LENGTH) {
    errors.push(`documentText must be at least ${MIN_REVIEW_TEXT_LENGTH} characters`);
  }

  return { valid: errors.length === 0, errors };
}
