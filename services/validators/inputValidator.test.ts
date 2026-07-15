import { describe, expect, it } from 'vitest';
import { validateGenerationPayload } from './inputValidator';

describe('validateGenerationPayload', () => {
  it('accepts a valid payload', () => {
    const result = validateGenerationPayload({ bab: 'bab1', topic: 'Digitalisasi UMKM Kuliner', additionalContext: '' });
    expect(result).toEqual({ valid: true, errors: [] });
  });

  it('rejects a missing or invalid bab', () => {
    expect(validateGenerationPayload({ topic: 'Digitalisasi UMKM Kuliner' }).valid).toBe(false);
    // @ts-expect-error intentionally invalid bab for the test
    expect(validateGenerationPayload({ bab: 'bab99', topic: 'Digitalisasi UMKM Kuliner' }).valid).toBe(false);
  });

  it('rejects a topic shorter than 10 characters', () => {
    const result = validateGenerationPayload({ bab: 'bab1', topic: 'pendek' });
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatch(/at least 10 characters/);
  });
});
