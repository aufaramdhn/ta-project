/**
 * Rough token estimate for pre-flight budgeting (PRD section 12.2 performance
 * budget, section 2 cost guardrails). Not exact — DeepSeek's real usage comes
 * back in the API response and should be preferred once available.
 */
const AVG_CHARS_PER_TOKEN = 4;

export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / AVG_CHARS_PER_TOKEN);
}
