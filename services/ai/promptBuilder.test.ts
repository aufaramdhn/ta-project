import { describe, expect, it } from 'vitest';
import { buildSystemPrompt, buildUserPrompt } from './promptBuilder';
import { GENERAL_PERSONA, BAB_PROMPTS } from './personaLibrary';

describe('buildSystemPrompt', () => {
  it('includes the general persona and the BAB-specific instructions', () => {
    const prompt = buildSystemPrompt({ bab: 'bab1', topic: 'x', additionalContext: '' });
    expect(prompt).toContain(GENERAL_PERSONA);
    expect(prompt).toContain(BAB_PROMPTS.bab1);
  });

  it('includes retrieved chunks and few-shot examples when provided', () => {
    const prompt = buildSystemPrompt({
      bab: 'bab2',
      topic: 'x',
      additionalContext: '',
      retrievedChunks: ['chunk konteks A'],
      fewShotExamples: ['contoh gaya B'],
    });
    expect(prompt).toContain('chunk konteks A');
    expect(prompt).toContain('contoh gaya B');
  });

  it('omits context/few-shot sections when not provided', () => {
    const prompt = buildSystemPrompt({ bab: 'bab1', topic: 'x', additionalContext: '' });
    expect(prompt).not.toContain('KONTEKS PEDOMAN INSTITUSI');
    expect(prompt).not.toContain('CONTOH GAYA PENULISAN');
  });
});

describe('buildUserPrompt', () => {
  it('includes the topic', () => {
    const prompt = buildUserPrompt({ bab: 'bab1', topic: 'Digitalisasi UMKM', additionalContext: '' });
    expect(prompt).toContain('Digitalisasi UMKM');
  });

  it('includes additional context only when non-empty', () => {
    const withContext = buildUserPrompt({ bab: 'bab1', topic: 'x', additionalContext: 'Metode kuantitatif' });
    expect(withContext).toContain('Metode kuantitatif');

    const withoutContext = buildUserPrompt({ bab: 'bab1', topic: 'x', additionalContext: '  ' });
    expect(withoutContext).not.toContain('Konteks tambahan');
  });
});
