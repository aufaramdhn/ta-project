/**
 * Row shapes for the Supabase schema in supabase/migrations/ (per
 * docs/DATABASE_MIGRATION_GUIDE.md). Hand-written for now; replace with
 * `supabase gen types typescript` output once the project is linked live.
 */

import type { BabId, CitationStyle, DocumentType } from './domain.types';

export type UserRole = 'anonymous' | 'student' | 'curator' | 'admin';

export interface ProfileRow {
  id: string;
  full_name: string | null;
  email: string;
  faculty: string | null;
  department: string | null;
  preferred_citation_style: CitationStyle;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DocumentRow {
  id: string;
  title: string;
  description: string | null;
  file_path: string;
  file_name: string;
  file_size_bytes: number;
  file_hash: string;
  file_type: DocumentType;
  bab_scope: BabId[] | null;
  faculty: string | null;
  department: string | null;
  citation_style: CitationStyle;
  is_public: boolean;
  is_verified: boolean;
  uploaded_by: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentChunkRow {
  id: string;
  document_id: string;
  content: string;
  embedding: number[];
  chunk_index: number;
  page_number: number | null;
  bab_tag: BabId | null;
  char_start: number | null;
  char_end: number | null;
  created_at: string;
}

export interface GenerationLogRow {
  id: string;
  user_id: string;
  bab: BabId;
  topic: string;
  additional_context: string | null;
  faculty: string | null;
  department: string | null;
  citation_style: CitationStyle;
  generated_text: string;
  raw_response: string | null;
  plagiarism_max_similarity: number;
  plagiarism_avg_similarity: number;
  plagiarism_warning: boolean;
  tokens_used: number | null;
  model_used: string;
  generation_time_ms: number | null;
  ip_address: string | null;
  user_agent: string | null;
  share_token: string | null;
  is_shared: boolean;
  created_at: string;
}

export type SecurityEventType =
  | 'AUTH_LOGIN_ATTEMPT'
  | 'AUTH_LOGIN_SUCCESS'
  | 'AUTH_LOGIN_FAILURE'
  | 'AUTH_MFA_CHALLENGE'
  | 'AUTH_MFA_FAILURE'
  | 'AUTH_LOGOUT'
  | 'AUTH_SESSION_EXPIRED'
  | 'ACCESS_CONTROL_VIOLATION'
  | 'PROMPT_INJECTION_DETECTED'
  | 'PROMPT_INJECTION_BLOCKED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'API_KEY_ROTATION'
  | 'DOCUMENT_UPLOAD_ATTEMPT'
  | 'DOCUMENT_UPLOAD_SUCCESS'
  | 'DOCUMENT_UPLOAD_FAILURE'
  | 'DOCUMENT_DELETE'
  | 'GENERATION_REQUEST'
  | 'GENERATION_SUCCESS'
  | 'GENERATION_FAILURE'
  | 'AI_RESPONSE_VALIDATION_FAILURE'
  | 'CIRCUIT_BREAKER_OPENED'
  | 'CIRCUIT_BREAKER_CLOSED'
  | 'SUSPICIOUS_ACTIVITY_DETECTED'
  | 'DATA_EXPORT_REQUEST'
  | 'ACCOUNT_DELETION_REQUEST';

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface AuditLogRow {
  id: string;
  event_type: SecurityEventType;
  severity: SeverityLevel;
  user_id: string | null;
  user_email: string | null;
  ip_address: string;
  user_agent: string | null;
  request_id: string | null;
  resource_type: string | null;
  resource_id: string | null;
  details: Record<string, unknown>;
  outcome: 'success' | 'failure' | 'blocked';
  created_at: string;
}

export interface RateLimitWindowRow {
  id: string;
  identifier: string;
  endpoint: string;
  window_start: string;
  request_count: number;
}

export interface MatchDocumentChunksRow {
  id: string;
  document_id: string;
  content: string;
  similarity: number;
  chunk_index: number;
  page_number: number | null;
  bab_tag: BabId | null;
  document_title: string;
  document_type: DocumentType;
}
