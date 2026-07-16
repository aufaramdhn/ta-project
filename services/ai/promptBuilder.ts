import type { BabId } from '@/tokens/types/domain.types';
import { GENERAL_PERSONA, BAB_PROMPTS } from './personaLibrary';
import { getFacultyTemplate } from './facultyTemplates';

/**
 * Per PRD_AI_Tugas_Akhir.md section 5.1 (Prompt Engineer stage) and 10.1.
 * retrievedChunks / fewShotExamples are wired in during Phase 2 (RAG); the
 * shape is defined now so the generator pipeline doesn't need to change later.
 */
export interface PromptContext {
  bab: BabId;
  topic: string;
  additionalContext: string;
  faculty?: string;
  retrievedChunks?: string[];
  fewShotExamples?: string[];
}

export function buildSystemPrompt(ctx: PromptContext): string {
  const sections = [GENERAL_PERSONA, BAB_PROMPTS[ctx.bab]];

  const facultyTemplate = getFacultyTemplate(ctx.faculty);
  if (facultyTemplate) {
    sections.push(
      `PANDUAN KHUSUS FAKULTAS ${ctx.faculty}:\n${facultyTemplate.citationGuidance}\n${facultyTemplate.vocabularyNote}`,
    );
  }

  if (ctx.retrievedChunks?.length) {
    sections.push(
      `KONTEKS PEDOMAN INSTITUSI (gunakan sebagai acuan, jangan disalin verbatim):\n${ctx.retrievedChunks.join('\n\n')}`,
    );
  }

  if (ctx.fewShotExamples?.length) {
    sections.push(`CONTOH GAYA PENULISAN YANG DIHARAPKAN:\n${ctx.fewShotExamples.join('\n\n')}`);
  }

  return sections.join('\n\n---\n\n');
}

export function buildUserPrompt(ctx: PromptContext): string {
  const parts = [`Topik penelitian: ${ctx.topic}`];
  if (ctx.additionalContext.trim()) {
    parts.push(`Konteks tambahan: ${ctx.additionalContext}`);
  }
  return parts.join('\n');
}
