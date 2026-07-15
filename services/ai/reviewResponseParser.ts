import { postProcess } from './postProcessor';

export interface ParsedReview {
  critiqueText: string;
  severityScore: number;
  suggestedChanges: string[];
}

const MIN_SEVERITY = 1;
const MAX_SEVERITY = 10;
const DEFAULT_SEVERITY = 5;

/**
 * Parses the delimited response format requested in reviewDocument.ts's
 * system prompt ("KRITIK:", "SARAN PERBAIKAN:", "SEVERITAS:"). The critique
 * prose still goes through the anti-AI postProcess pipeline; suggestions are
 * a functional list (section 10.2 requirement 7), so their numbering is
 * stripped but each line is kept as a separate actionable item.
 */
export function parseReviewResponse(raw: string): ParsedReview {
  const severityMatch = raw.match(/SEVERITAS:\s*(\d+)/i);
  const severityScore = severityMatch
    ? Math.min(MAX_SEVERITY, Math.max(MIN_SEVERITY, parseInt(severityMatch[1], 10)))
    : DEFAULT_SEVERITY;

  const withoutSeverity = raw.replace(/SEVERITAS:\s*\d+/i, '');
  const [beforeSuggestions, afterSuggestions] = withoutSeverity.split(/SARAN PERBAIKAN:/i);

  const critiqueText = postProcess(beforeSuggestions.replace(/KRITIK:/i, '').trim());

  const suggestedChanges = (afterSuggestions ?? '')
    .split('\n')
    .map((line) => line.replace(/^[ \t]*(\d+\.|[-*•])\s*/, '').trim())
    .filter(Boolean);

  return { critiqueText, severityScore, suggestedChanges };
}
