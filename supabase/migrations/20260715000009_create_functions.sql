-- Per docs/DATABASE_MIGRATION_GUIDE.md Step 4.

-- 4.1 Semantic Search Function (RAG core)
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
SECURITY DEFINER -- Jalankan dengan privilege owner, bypass RLS untuk function ini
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
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

GRANT EXECUTE ON FUNCTION match_document_chunks TO authenticated;
GRANT EXECUTE ON FUNCTION match_document_chunks TO anon;

-- 4.2 Full-Text Search Function (fallback jika vector tidak tersedia)
ALTER TABLE document_chunks ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (to_tsvector('indonesian', content)) STORED;

CREATE INDEX IF NOT EXISTS idx_chunks_search_vector ON document_chunks USING GIN(search_vector);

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
  ORDER BY rank DESC
  LIMIT match_count;
END;
$$;

-- 4.3 Audit Log Insert Function
CREATE OR REPLACE FUNCTION insert_audit_log(
  p_event_type security_event_type,
  p_severity severity_level,
  p_user_id UUID,
  p_user_email TEXT,
  p_ip_address INET,
  p_user_agent TEXT,
  p_request_id TEXT,
  p_resource_type TEXT,
  p_resource_id UUID,
  p_details JSONB,
  p_outcome TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO audit_logs (
    event_type, severity, user_id, user_email, ip_address, user_agent,
    request_id, resource_type, resource_id, details, outcome
  ) VALUES (
    p_event_type, p_severity, p_user_id, p_user_email, p_ip_address, p_user_agent,
    p_request_id, p_resource_type, p_resource_id, p_details, p_outcome
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;
