import { fetchWithTimeout } from '@/services/http/fetchClient';
import { AiGatewayError, backoffDelayMs, isRetryableStatus, sleep } from '@/services/http/errorHandler';

const HF_ENDPOINT =
  'https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2';
const EMBEDDING_TIMEOUT_MS = 30_000;
const MAX_ATTEMPTS = 3;

/**
 * Per PRD_AI_Tugas_Akhir.md section 9.2: sentence-transformers/all-MiniLM-L6-v2
 * (384 dimensions). Retries on 429 with backoff — HF's free tier queues cold
 * model loads behind 429s rather than 5xx.
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.HUGGINGFACE_API_TOKEN;
  if (!apiKey) {
    throw new AiGatewayError('HUGGINGFACE_API_TOKEN is not configured', 'EMBEDDING_NOT_CONFIGURED');
  }

  let lastError: unknown;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      const response = await fetchWithTimeout(HF_ENDPOINT, {
        method: 'POST',
        timeoutMs: EMBEDDING_TIMEOUT_MS,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ inputs: texts, options: { wait_for_model: true } }),
      });

      if (!response.ok) {
        const error = new AiGatewayError(`Embedding API responded with status ${response.status}`, 'EMBEDDING_ERROR');
        (error as AiGatewayError & { status: number }).status = response.status;
        throw error;
      }

      return (await response.json()) as number[][];
    } catch (error) {
      lastError = error;
      const status = (error as AiGatewayError & { status?: number }).status;

      if (status === undefined || !isRetryableStatus(status) || attempt === MAX_ATTEMPTS - 1) {
        throw error;
      }
      await sleep(backoffDelayMs(attempt));
    }
  }

  throw lastError instanceof Error ? lastError : new AiGatewayError('Embedding request failed', 'EMBEDDING_ERROR');
}

export async function embedText(text: string): Promise<number[]> {
  const [embedding] = await embedTexts([text]);
  return embedding;
}
