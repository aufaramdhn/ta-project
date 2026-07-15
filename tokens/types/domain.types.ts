/** Per PRD_AI_Tugas_Akhir.md section 8.2. */

export type BabId = 'bab1' | 'bab2' | 'bab3' | 'bab4' | 'bab5' | 'review';

export type CitationStyle = 'apa' | 'harvard' | 'chicago' | 'ieee';

export type DocumentType = 'guideline' | 'example_report';

export interface DocumentMeta {
  id: string;
  title: string;
  fileType: DocumentType;
  babScope: BabId[] | null;
  faculty: string | null;
  department: string | null;
  citationStyle: CitationStyle;
  createdAt: string;
}

export interface GenerationPayload {
  bab: BabId;
  topic: string;
  additionalContext: string;
  faculty?: string;
  department?: string;
  citationStyle?: CitationStyle;
}

export interface GenerationResult {
  bab: BabId;
  generatedText: string;
  rawText: string;              // for debugging
  plagiarismMetrics: PlagiarismMetrics;
  contextUsed: number;
  tokensUsed: number;
  modelUsed: string;
}

export interface PlagiarismMetrics {
  maxSimilarity: number;        // percentage 0-100
  avgSimilarity: number;
  warning: boolean;
  matches: PlagiarismMatch[];
}

export interface PlagiarismMatch {
  sourceText: string;
  similarityScore: number;
  documentId?: string;
}

export interface ReviewPayload {
  documentText: string;
  bab: BabId;
  focusAreas?: string[];        // 'methodology', 'theory', 'grammar'
}

export interface ReviewResult {
  critiqueText: string;
  severityScore: number;        // 1-10
  suggestedChanges: string[];
}
