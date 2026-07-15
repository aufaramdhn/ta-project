import { describe, expect, it } from 'vitest';
import { parseReviewResponse } from './reviewResponseParser';

describe('parseReviewResponse', () => {
  it('parses critique, suggestions, and severity from the delimited format', () => {
    const raw = `KRITIK:
Terdapat kelemahan pada definisi operasional variabel dalam penelitian ini.

SARAN PERBAIKAN:
1. Perjelas definisi populasi target.
2. Gunakan teknik sampling probability.

SEVERITAS: 6`;

    const result = parseReviewResponse(raw);

    expect(result.critiqueText).toContain('kelemahan pada definisi operasional');
    expect(result.suggestedChanges).toEqual([
      'Perjelas definisi populasi target.',
      'Gunakan teknik sampling probability.',
    ]);
    expect(result.severityScore).toBe(6);
  });

  it('defaults severity to 5 when missing', () => {
    const result = parseReviewResponse('KRITIK:\nTeks kritik.\n\nSARAN PERBAIKAN:\nSatu saran.');
    expect(result.severityScore).toBe(5);
  });

  it('clamps severity to the 1-10 range', () => {
    expect(parseReviewResponse('SEVERITAS: 15').severityScore).toBe(10);
    expect(parseReviewResponse('SEVERITAS: 0').severityScore).toBe(1);
  });

  it('runs the critique text through anti-AI post-processing', () => {
    const raw = 'KRITIK:\n- Ini poin dengan dash prefix.\n\nSARAN PERBAIKAN:\nSaran.';
    const result = parseReviewResponse(raw);
    expect(result.critiqueText).not.toMatch(/^-/m);
  });
});
