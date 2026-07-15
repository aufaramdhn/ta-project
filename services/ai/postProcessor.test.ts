import { describe, expect, it } from 'vitest';
import { postProcess, checkAcademicVoice } from './postProcessor';

describe('postProcess', () => {
  it('removes thinking tags entirely (rule 5)', () => {
    const raw = '<think>internal reasoning here</think>Penelitian ini membahas...';
    expect(postProcess(raw)).toBe('Penelitian ini membahas...');
  });

  it('strips dash-prefixed lines (rule 1)', () => {
    const raw = '- Latar belakang penelitian\n-- Rumusan masalah\n– Tujuan\n— Manfaat';
    const result = postProcess(raw);
    expect(result).not.toMatch(/^[ \t]*[-–—]/m);
    expect(result).toContain('Latar belakang penelitian');
  });

  it('strips bullet glyphs (rule 2)', () => {
    const raw = '• Poin pertama\n* Poin kedua\n▪ Poin ketiga\n◦ Poin keempat';
    const result = postProcess(raw);
    expect(result).not.toMatch(/^[ \t]*[*•▪◦]/m);
  });

  it('strips auto-numbering by default (rule 3)', () => {
    const raw = '1. Pertama\n2. Kedua\na) Ketiga';
    const result = postProcess(raw);
    expect(result).not.toMatch(/^[ \t]*(\d+\.|[a-z]\))/m);
  });

  it('preserves numbering when allowNumbering is set', () => {
    const raw = '1. Pertama\n2. Kedua';
    const result = postProcess(raw, { allowNumbering: true });
    expect(result).toContain('1. Pertama');
  });

  it('strips AI meta-phrases wherever they occur (rule 4)', () => {
    const raw = 'Berikut adalah hasil analisis. Sebagai AI, saya akan membantu menjelaskan.';
    const result = postProcess(raw);
    expect(result).not.toMatch(/berikut adalah|sebagai ai|saya akan membantu/i);
  });

  it('collapses 3+ consecutive newlines to a single paragraph break (rule 6)', () => {
    const raw = 'Paragraf satu.\n\n\n\nParagraf dua.';
    expect(postProcess(raw)).toBe('Paragraf satu.\n\nParagraf dua.');
  });
});

describe('checkAcademicVoice', () => {
  it('flags conversational markers at sentence start', () => {
    const text = 'Jadi, penelitian ini penting. Nah, itu sebabnya kami lanjutkan.';
    const flags = checkAcademicVoice(text);
    expect(flags.map((f) => f.marker)).toEqual(['Jadi', 'Nah']);
  });

  it('does not flag clean academic text', () => {
    expect(checkAcademicVoice('Penelitian ini menganalisis dampak digitalisasi.')).toHaveLength(0);
  });
});
