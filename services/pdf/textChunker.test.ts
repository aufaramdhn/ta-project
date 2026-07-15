import { describe, expect, it } from 'vitest';
import { chunkText, detectBabTag } from './textChunker';

describe('chunkText', () => {
  it('returns a single chunk for text shorter than chunkSize', () => {
    const chunks = chunkText('Teks pendek.', 1000, 200);
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toMatchObject({ content: 'Teks pendek.', chunkIndex: 0, charStart: 0 });
  });

  it('returns an empty array for empty/whitespace-only input', () => {
    expect(chunkText('')).toEqual([]);
    expect(chunkText('   \n\t  ')).toEqual([]);
  });

  it('splits long text into overlapping chunks of the configured size', () => {
    const text = 'a'.repeat(2500);
    const chunks = chunkText(text, 1000, 200);

    expect(chunks[0]).toMatchObject({ chunkIndex: 0, charStart: 0, charEnd: 1000 });
    expect(chunks[1]).toMatchObject({ chunkIndex: 1, charStart: 800, charEnd: 1800 });
    expect(chunks[2].charEnd).toBe(text.length);

    // Consecutive chunks overlap by exactly `overlap` characters.
    expect(chunks[0].content.slice(-200)).toBe(chunks[1].content.slice(0, 200));
  });

  it('reaches the exact end of the text without an extra trailing chunk', () => {
    const text = 'x'.repeat(1000);
    const chunks = chunkText(text, 1000, 200);
    expect(chunks).toHaveLength(1);
    expect(chunks[0].charEnd).toBe(1000);
  });
});

describe('detectBabTag', () => {
  it('detects BAB 1 headings', () => {
    expect(detectBabTag('BAB I PENDAHULUAN\nLatar belakang...')).toBe('bab1');
  });

  it('detects BAB 2 via numeric heading', () => {
    expect(detectBabTag('2. TINJAUAN PUSTAKA\nMenurut...')).toBe('bab2');
  });

  it('returns null when no heading is present', () => {
    expect(detectBabTag('Teks tanpa heading BAB apapun.')).toBeNull();
  });
});
