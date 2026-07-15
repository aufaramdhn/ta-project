-- Per docs/DATABASE_MIGRATION_GUIDE.md Step 3.2.
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  file_hash TEXT NOT NULL, -- SHA-256 untuk integritas
  file_type document_type NOT NULL,
  bab_scope bab_id[] DEFAULT NULL, -- Array BAB yang dicakup
  faculty TEXT,
  department TEXT,
  citation_style citation_style DEFAULT 'apa',
  is_public BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false, -- Untuk quarantine workflow
  uploaded_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(file_type);
CREATE INDEX IF NOT EXISTS idx_documents_faculty ON documents(faculty);
CREATE INDEX IF NOT EXISTS idx_documents_bab_scope ON documents USING GIN(bab_scope);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by ON documents(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_documents_is_public ON documents(is_public);
CREATE INDEX IF NOT EXISTS idx_documents_is_verified ON documents(is_verified);
