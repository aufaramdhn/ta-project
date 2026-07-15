/** Per PRD_AI_Tugas_Akhir.md section 9.2 Retry Policy: retry on 429 and 5xx only. */
export function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

export function backoffDelayMs(attempt: number): number {
  return 2 ** attempt * 1000; // attempt 0 -> 1s, 1 -> 2s, 2 -> 4s
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class AiGatewayError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'AiGatewayError';
  }
}
