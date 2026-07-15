-- Per docs/DATABASE_MIGRATION_GUIDE.md Step 3.6. Only needed if not using Upstash Redis.
CREATE TABLE IF NOT EXISTS rate_limit_windows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier TEXT NOT NULL, -- IP address atau user_id
  endpoint TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  request_count INTEGER NOT NULL DEFAULT 1,
  UNIQUE(identifier, endpoint, window_start)
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_lookup
  ON rate_limit_windows(identifier, endpoint, window_start DESC);

-- Cleanup harus dijalankan periodik via cron job Supabase atau Edge Function.
CREATE OR REPLACE FUNCTION cleanup_rate_limit_windows()
RETURNS void AS $$
BEGIN
  DELETE FROM rate_limit_windows
  WHERE window_start < NOW() - INTERVAL '1 hour';
END;
$$ LANGUAGE plpgsql;
