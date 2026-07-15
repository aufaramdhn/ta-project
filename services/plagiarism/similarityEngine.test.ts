import { describe, expect, it } from 'vitest';
import { cosineSimilarity, classifySeverity, extractLongestSentences } from './similarityEngine';

describe('cosineSimilarity', () => {
  it('returns 1 for identical vectors', () => {
    expect(cosineSimilarity([1, 2, 3], [1, 2, 3])).toBeCloseTo(1);
  });

  it('returns 0 for orthogonal vectors', () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0);
  });

  it('returns -1 for opposite vectors', () => {
    expect(cosineSimilarity([1, 0], [-1, 0])).toBeCloseTo(-1);
  });

  it('returns 0 when a vector has zero magnitude', () => {
    expect(cosineSimilarity([0, 0], [1, 2])).toBe(0);
  });
});

describe('classifySeverity', () => {
  it('classifies per PRD section 10.4 thresholds', () => {
    expect(classifySeverity(0)).toBe('safe');
    expect(classifySeverity(40)).toBe('safe');
    expect(classifySeverity(41)).toBe('caution');
    expect(classifySeverity(75)).toBe('caution');
    expect(classifySeverity(76)).toBe('high_risk');
    expect(classifySeverity(100)).toBe('high_risk');
  });
});

describe('extractLongestSentences', () => {
  it('returns the N longest sentences, longest first', () => {
    const text = 'Kalimat pendek. Ini adalah kalimat yang jauh lebih panjang dari yang lain. Sedang saja.';
    const result = extractLongestSentences(text, 2);
    expect(result).toHaveLength(2);
    expect(result[0]).toContain('jauh lebih panjang');
  });

  it('returns an empty array for empty input', () => {
    expect(extractLongestSentences('')).toEqual([]);
  });
});
