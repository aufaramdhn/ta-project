import { searchGoogle } from '@/services/search/googleSearchClient';
import { extractLongestSentences } from './similarityEngine';

export interface WebPlagiarismMatch {
  sentence: string;
  url: string;
  title: string;
}

export interface WebPlagiarismResult {
  /** false when Google Custom Search isn't configured — distinguishes "not checked" from "no matches". */
  checked: boolean;
  flagged: boolean;
  matches: WebPlagiarismMatch[];
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Optional web plagiarism check per PRD_AI_Tugas_Akhir.md section 10.4 point
 * 3: search the 3 longest sentences via Google Custom Search, flag an exact
 * (substring) match in the first result's snippet. Best-effort — a failed
 * lookup for one sentence doesn't abort the others.
 */
export async function checkWebPlagiarism(generatedText: string): Promise<WebPlagiarismResult> {
  if (!process.env.GOOGLE_CUSTOM_SEARCH_API_KEY || !process.env.GOOGLE_CUSTOM_SEARCH_ENGINE_ID) {
    return { checked: false, flagged: false, matches: [] };
  }

  const sentences = extractLongestSentences(generatedText, 3);
  const matches: WebPlagiarismMatch[] = [];

  for (const sentence of sentences) {
    try {
      const [first] = await searchGoogle(`"${sentence}"`);
      if (first && normalize(first.snippet).includes(normalize(sentence).slice(0, 60))) {
        matches.push({ sentence, url: first.link, title: first.title });
      }
    } catch {
      // best-effort: skip this sentence, keep checking the rest.
    }
  }

  return { checked: true, flagged: matches.length > 0, matches };
}
