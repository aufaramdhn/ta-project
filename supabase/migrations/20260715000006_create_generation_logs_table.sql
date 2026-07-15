-- Per docs/DATABASE_MIGRATION_GUIDE.md Step 3.4.
CREATE TABLE IF NOT EXISTS generation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bab bab_id NOT NULL,
  topic TEXT NOT NULL,
  additional_context TEXT,
  faculty TEXT,
  department TEXT,
  citation_style citation_style DEFAULT 'apa',
  generated_text TEXT NOT NULL,
  raw_response TEXT, -- Untuk debugging
  plagiarism_max_similarity NUMERIC(5,2) DEFAULT 0,
  plagiarism_avg_similarity NUMERIC(5,2) DEFAULT 0,
  plagiarism_warning BOOLEAN DEFAULT false,
  tokens_used INTEGER,
  model_used TEXT DEFAULT 'deepseek-v4-flash',
  generation_time_ms INTEGER, -- Latency tracking
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_logs_user_id ON generation_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_bab ON generation_logs(bab);
CREATE INDEX IF NOT EXISTS idx_logs_created_at ON generation_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_model ON generation_logs(model_used);
