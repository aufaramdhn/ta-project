import { fetchWithTimeout } from '@/services/http/fetchClient';

const SEARCH_TIMEOUT_MS = 10_000;

export interface SearchResultItem {
  title: string;
  link: string;
  snippet: string;
}

/** Per PRD_AI_Tugas_Akhir.md section 9.2: Google Custom Search JSON API, 100 queries/day free tier. */
export async function searchGoogle(query: string): Promise<SearchResultItem[]> {
  const apiKey = process.env.GOOGLE_CUSTOM_SEARCH_API_KEY;
  const engineId = process.env.GOOGLE_CUSTOM_SEARCH_ENGINE_ID;
  if (!apiKey || !engineId) return [];

  const url = new URL('https://www.googleapis.com/customsearch/v1');
  url.searchParams.set('key', apiKey);
  url.searchParams.set('cx', engineId);
  url.searchParams.set('q', query);

  const response = await fetchWithTimeout(url.toString(), { timeoutMs: SEARCH_TIMEOUT_MS });
  if (!response.ok) return [];

  const data = (await response.json()) as { items?: SearchResultItem[] };
  return data.items ?? [];
}
