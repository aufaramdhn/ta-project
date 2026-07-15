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
 * Fallback per PRD_AI_Tugas_Akhir.md section 9.2: Gemini 1.5 Flash (free
 * tier) via OpenRouter, used only when DeepSeek exhausts its retries on a
 * retryable (429/5xx) error.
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
    model: 'google/gemini-flash-1.5:free',
    messages,
    temperature: options.temperature,
    max_tokens: options.maxTokens,
  });

  return {
    text: data.choices[0]?.message.content ?? '',
    tokensUsed: data.usage?.total_tokens ?? 0,
    modelUsed: 'gemini-1.5-flash (openrouter fallback)',
  };
}

/**
 * Calls DeepSeek chat completions with retry + exponential backoff (1s, 2s,
 * 4s per PRD section 9.2), falling back to Gemini via OpenRouter if all
 * attempts fail with a retryable (429/5xx) status.
 */
export async function callDeepseekChat(
  messages: ChatMessage[],
  options: ChatCompletionOptions = {},
): Promise<ChatCompletionResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new AiGatewayError('DEEPSEEK_API_KEY is not configured', 'AI_GATEWAY_NOT_CONFIGURED');
  }

  const baseUrl = process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com/v1';
  const model = options.model ?? 'deepseek-chat';
  const temperature = options.temperature ?? 0.7;
  const maxTokens = options.maxTokens ?? 4000;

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
  } catch {
    throw lastError instanceof Error
      ? lastError
      : new AiGatewayError('DeepSeek API did not respond within the allocated time.', 'AI_GATEWAY_TIMEOUT');
  }
}
