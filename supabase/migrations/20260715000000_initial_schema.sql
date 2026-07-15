-- Per docs/PRD_AI_Tugas_Akhir.md section 8.1.
-- Enable vector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Institutional documents (guidelines + exemplary reports)
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  file_path TEXT NOT NULL,              -- Supabase Storage path
  file_type TEXT CHECK (file_type IN ('guideline', 'example_report')),
  bab_scope TEXT[],                       -- ['bab1', 'bab2', 'bab3'] or NULL for all
  faculty TEXT,
  department TEXT,
  citation_style TEXT DEFAULT 'apa',
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chunked text segments for vector search (RAG context)
CREATE TABLE document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding VECTOR(384),                  -- all-MiniLM-L6-v2 dimension
  chunk_index INTEGER NOT NULL,
  bab_tag TEXT,                           -- 'bab1', 'bab2', etc.
  page_number INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User generation history (optional, for session replay)
CREATE TABLE generation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  bab TEXT NOT NULL,
  topic TEXT NOT NULL,
  generated_text TEXT NOT NULL,
  plagiarism_score_max NUMERIC(5,2),
  plagiarism_score_avg NUMERIC(5,2),
  tokens_used INTEGER,
  model_used TEXT DEFAULT 'deepseek-v4-flash',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User profiles for faculty/department context
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  faculty TEXT,
  department TEXT,
  preferred_citation_style TEXT DEFAULT 'apa',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vector similarity search function
CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding VECTOR(384),
  match_threshold FLOAT,
  match_count INT,
  bab_filter TEXT DEFAULT NULL,
  faculty_filter TEXT DEFAULT NULL
)
RETURNS TABLE(
  id UUID,
  document_id UUID,
  content TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    document_chunks.id,
    document_chunks.document_id,
    document_chunks.content,
    1 - (document_chunks.embedding <=> query_embedding) AS similarity
  FROM document_chunks
  WHERE
    document_chunks.embedding <=> query_embedding < 1 - match_threshold
    AND (bab_filter IS NULL OR document_chunks.bab_tag = bab_filter)
    AND (faculty_filter IS NULL OR document_chunks.document_id IN (
      SELECT d.id FROM documents d WHERE d.faculty = faculty_filter
    ))
  ORDER BY document_chunks.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
