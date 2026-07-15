-- Fix: match_document_chunks and search_document_chunks_text are SECURITY
-- DEFINER (they bypass RLS by design) but only checked d.is_verified, not
-- d.is_public — an anonymous caller could retrieve chunks from another
-- user's unpublished documents. Mirror the same visibility rule enforced by
-- the "Chunks inherit document visibility" RLS policy on document_chunks
-- (supabase/migrations/20260715000012_create_rls_policies.sql).

CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding VECTOR(384),
  match_threshold FLOAT,
  match_count INT,
  bab_filter bab_id DEFAULT NULL,
  faculty_filter TEXT DEFAULT NULL,
  document_type_filter document_type DEFAULT NULL
)
RETURNS TABLE(
  id UUID,
  document_id UUID,
  content TEXT,
  similarity FLOAT,
  chunk_index INTEGER,
  page_number INTEGER,
  bab_tag bab_id,
  document_title TEXT,
  document_type document_type
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    dc.id,
    dc.document_id,
    dc.content,
    1 - (dc.embedding <=> query_embedding) AS similarity,
    dc.chunk_index,
    dc.page_number,
    dc.bab_tag,
    d.title AS document_title,
    d.file_type AS document_type
  FROM document_chunks dc
  JOIN documents d ON d.id = dc.document_id
  WHERE
    dc.embedding <=> query_embedding < 1 - match_threshold
    AND (bab_filter IS NULL OR dc.bab_tag = bab_filter)
    AND (faculty_filter IS NULL OR d.faculty = faculty_filter)
    AND (document_type_filter IS NULL OR d.file_type = document_type_filter)
    AND d.is_verified = true
    AND (d.is_public = true OR d.uploaded_by = auth.uid())
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_document_chunks_text(
  search_query TEXT,
  match_count INT,
  bab_filter bab_id DEFAULT NULL
)
RETURNS TABLE(
  id UUID,
  document_id UUID,
  content TEXT,
  rank FLOAT,
  document_title TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    dc.id,
    dc.document_id,
    dc.content,
    ts_rank(dc.search_vector, plainto_tsquery('indonesian', search_query)) AS rank,
    d.title AS document_title
  FROM document_chunks dc
  JOIN documents d ON d.id = dc.document_id
  WHERE
    dc.search_vector @@ plainto_tsquery('indonesian', search_query)
    AND (bab_filter IS NULL OR dc.bab_tag = bab_filter)
    AND d.is_verified = true
    AND (d.is_public = true OR d.uploaded_by = auth.uid())
  ORDER BY rank DESC
  LIMIT match_count;
END;
$$;
