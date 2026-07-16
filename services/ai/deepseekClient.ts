import { fetchWithTimeout } from '@/services/http/fetchClient';
import { AiGatewayError, backoffDelayMs, isRetryableStatus, sleep } from '@/services/http/errorHandler';

export interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

export type DeepseekModel = 'deepseek-chat' | 'deepseek-reasoner';

export interface ChatCompletionOptions {
  model?: DeepseekModel;
  temperature?: number;
  maxTokens?: number;
}

export interface ChatCompletionResult {
  text: string;
  tokensUsed: number;
  modelUsed: string;
}

const DEEPSEEK_TIMEOUT_MS = 30_000;
const MAX_ATTEMPTS = 3;

interface OpenAiCompatibleResponse {
  choices: { message: { content: string } }[];
  usage?: { total_tokens?: number };
}

async function requestChatCompletion(
  url: string,
  apiKey: string,
  body: Record<string, unknown>,
): Promise<OpenAiCompatibleResponse> {
  const response = await fetchWithTimeout(url, {
    method: 'POST',
    timeoutMs: DEEPSEEK_TIMEOUT_MS,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = new AiGatewayError(
      `AI gateway responded with status ${response.status}`,
      'AI_GATEWAY_ERROR',
    );
    (error as AiGatewayError & { status: number }).status = response.status;
    throw error;
  }

  return response.json() as Promise<OpenAiCompatibleResponse>;
}

/**
 * Fallback per PRD_AI_Tugas_Akhir.md section 9.2, used when DeepSeek exhausts
 * its retries on a retryable (429/5xx) error, or as the primary provider
 * when DEEPSEEK_API_KEY isn't set at all.
 *
 * Uses `openrouter/free`, OpenRouter's auto-router across whichever free
 * model is currently available, rather than pinning a specific vendor's free
 * slug — OpenRouter's free-tier lineup rotates (e.g. Gemini's free slot was
 * pulled after this was first written), so a hardcoded model id goes stale.
 */
async function callOpenRouterFallback(
  messages: ChatMessage[],
  options: Required<Pick<ChatCompletionOptions, 'temperature' | 'maxTokens'>>,
): Promise<ChatCompletionResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new AiGatewayError('OPENROUTER_API_KEY is not configured', 'FALLBACK_NOT_CONFIGURED');
  }

  const data = await requestChatCompletion('https://openrouter.ai/api/v1/chat/completions', apiKey, {
    model: 'openrouter/free',
    messages,
    temperature: options.temperature,
    max_tokens: options.maxTokens,
  });

  return {
    text: data.choices[0]?.message.content ?? '',
    tokensUsed: data.usage?.total_tokens ?? 0,
    modelUsed: 'openrouter/free',
  };
}

/**
 * Calls DeepSeek chat completions with retry + exponential backoff (1s, 2s,
 * 4s per PRD section 9.2), falling back to Gemini via OpenRouter if all
 * attempts fail with a retryable (429/5xx) status.
 *
 * If DEEPSEEK_API_KEY isn't set at all, this skips straight to the Gemini
 * fallback as the primary provider — a deliberate accommodation for running
 * on OpenRouter's free tier alone (no DeepSeek credit) rather than the
 * no-key case being a hard error.
 */
export async function callDeepseekChat(
  messages: ChatMessage[],
  options: ChatCompletionOptions = {},
): Promise<ChatCompletionResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const temperature = options.temperature ?? 0.7;
  const maxTokens = options.maxTokens ?? 4000;

  if (!apiKey) {
    return callOpenRouterFallback(messages, { temperature, maxTokens });
  }

  const baseUrl = process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com/v1';
  const model = options.model ?? 'deepseek-chat';

  let lastError: unknown;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      const data = await requestChatCompletion(`${baseUrl}/chat/completions`, apiKey, {
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
      });

      return {
        text: data.choices[0]?.message.content ?? '',
        tokensUsed: data.usage?.total_tokens ?? 0,
        modelUsed: model,
      };
    } catch (error) {
      lastError = error;
      const status = (error as AiGatewayError & { status?: number }).status;

      // 401/403: the key is missing/invalid/out of credit — retrying won't help,
      // but unlike a genuine client error (400) it's still worth falling back
      // to Gemini rather than failing the request outright.
      if (status === 401 || status === 403) break;

      if (status === undefined || !isRetryableStatus(status)) {
        throw error;
      }

      if (attempt < MAX_ATTEMPTS - 1) {
        await sleep(backoffDelayMs(attempt));
      }
    }
  }

  try {
    return await callOpenRouterFallback(messages, { temperature, maxTokens });
  } catch (fallbackError) {
    // Surface the fallback's own error, not the DeepSeek error that triggered
    // it — swallowing it here previously made "fallback also failed" look
    // identical to "DeepSeek failed", which is undebuggable from the outside.
    if (fallbackError instanceof Error) throw fallbackError;
    throw lastError instanceof Error
      ? lastError
      : new AiGatewayError('DeepSeek API did not respond within the allocated time.', 'AI_GATEWAY_TIMEOUT');
  }
}
