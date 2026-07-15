-- Per docs/DATABASE_MIGRATION_GUIDE.md Step 3.5.
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type security_event_type NOT NULL,
  severity severity_level NOT NULL DEFAULT 'low',
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email TEXT,
  ip_address INET NOT NULL,
  user_agent TEXT,
  request_id TEXT,
  resource_type TEXT, -- 'document', 'generation', 'auth', dll
  resource_id UUID,
  details JSONB DEFAULT '{}',
  outcome TEXT NOT NULL DEFAULT 'success' CHECK (outcome IN ('success', 'failure', 'blocked')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_event_type ON audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_audit_severity ON audit_logs(severity);
CREATE INDEX IF NOT EXISTS idx_audit_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_ip ON audit_logs(ip_address);

CREATE INDEX IF NOT EXISTS idx_audit_critical
  ON audit_logs(event_type, created_at)
  WHERE severity IN ('high', 'critical');
