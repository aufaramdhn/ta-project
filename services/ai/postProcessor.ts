/**
 * Anti-AI output pipeline. Mandatory per docs/PRD_AI_Tugas_Akhir.md section 12.1 —
 * every rule below maps 1:1 to a numbered rule in that section. Pure and
 * framework-agnostic (Tier 1, section 7.1); never import React or Next.js.
 */

const META_PHRASES = [
  'Sebagai AI',
  'Sebagai asisten',
  'Sebagai model bahasa',
  'Saya akan membantu',
  'Saya siap',
  'Mari kita',
  'Mari saya',
  'Pertama-tama',
  'Berikut adalah',
  'Berikut ini',
  'Perlu diingat',
  'Harus dicatat',
];

const CONVERSATIONAL_MARKERS = ['Jadi', 'Nah', 'Oke', 'Ya'];

export interface PostProcessOptions {
  /** Set true only when the user explicitly asked for a numbered list. Default: strip numbering. */
  allowNumbering?: boolean;
}

/** Rule 5: remove <think>...</think> reasoning artifacts (DeepSeek R1-style models). */
function stripThinkingTags(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '');
}

/** Rule 4: strip AI meta-commentary phrases wherever they occur. */
function stripMetaPhrases(text: string): string {
  let result = text;
  for (const phrase of META_PHRASES) {
    const pattern = new RegExp(`${escapeRegExp(phrase)}[,:]?\\s*`, 'gi');
    result = result.replace(pattern, '');
  }
  return result;
}

/** Rule 1: strip dash-prefixed lines (-, --, –, —), merging content back into flowing text. */
function stripDashPrefixes(text: string): string {
  return text.replace(/^[ \t]*[-–—]{1,2}[ \t]+/gm, '');
}

/** Rule 2: strip bullet-glyph prefixes (*, •, ▪, ◦). */
function stripBulletArtifacts(text: string): string {
  return text.replace(/^[ \t]*[*•▪◦][ \t]+/gm, '');
}

/** Rule 3: strip auto-numbering ("1.", "2.", "a)", "b)") unless explicitly requested. */
function stripAutoNumbering(text: string): string {
  return text.replace(/^[ \t]*(\d+\.|[a-zA-Z]\))[ \t]+/gm, '');
}

/** Rule 6: collapse 3+ consecutive newlines down to a single paragraph break. */
function normalizeParagraphs(text: string): string {
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Runs the full mandatory pipeline (rules 1, 2, 4, 5, 6, and 3 unless `allowNumbering`). */
export function postProcess(rawText: string, options: PostProcessOptions = {}): string {
  let text = stripThinkingTags(rawText);
  text = stripMetaPhrases(text);
  text = stripDashPrefixes(text);
  text = stripBulletArtifacts(text);
  if (!options.allowNumbering) {
    text = stripAutoNumbering(text);
  }
  return normalizeParagraphs(text);
}

export interface AcademicVoiceFlag {
  marker: string;
  index: number;
}

/**
 * Rule 7: flag (does not rewrite) conversational conjunctions at sentence
 * start, since auto-replacing risks changing meaning — surfaced to the
 * caller for manual review instead.
 */
export function checkAcademicVoice(text: string): AcademicVoiceFlag[] {
  const flags: AcademicVoiceFlag[] = [];
  const pattern = new RegExp(`(^|[.!?]\\s+)(${CONVERSATIONAL_MARKERS.join('|')})\\b`, 'g');
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    flags.push({ marker: match[2], index: match.index + match[1].length });
  }
  return flags;
}
