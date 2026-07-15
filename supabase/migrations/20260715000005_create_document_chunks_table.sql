-- Per docs/DATABASE_MIGRATION_GUIDE.md Step 3.3.
CREATE TABLE IF NOT EXISTS document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding VECTOR(384) NOT NULL, -- all-MiniLM-L6-v2 dimension
  chunk_index INTEGER NOT NULL,
  page_number INTEGER,
  bab_tag bab_id,
  char_start INTEGER, -- Posisi karakter awal di dokumen asli
  char_end INTEGER,   -- Posisi karakter akhir
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chunks_document ON document_chunks(document_id);
CREATE INDEX IF NOT EXISTS idx_chunks_bab_tag ON document_chunks(bab_tag);

-- IVFFlat untuk performa (dataset < 100k chunks). Migrate ke HNSW jika lebih besar.
CREATE INDEX IF NOT EXISTS idx_chunks_embedding_ivfflat
  ON document_chunks
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);
