-- Per PRD_AI_Tugas_Akhir.md section 15 Phase 5: "share link to generated draft".
ALTER TABLE generation_logs ADD COLUMN IF NOT EXISTS share_token UUID UNIQUE;
ALTER TABLE generation_logs ADD COLUMN IF NOT EXISTS is_shared BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_generation_logs_share_token ON generation_logs(share_token);

-- generation_logs previously had no UPDATE policy at all (only SELECT/INSERT
-- from migration 000012), so users could not toggle sharing on their own
-- rows — RLS denies unlisted operations by default.
CREATE POLICY "Users can update own logs"
  ON generation_logs FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Public read for shared drafts only — the anon key must be able to fetch a
-- row by share_token without being the owner, but only once explicitly shared.
CREATE POLICY "Public can read shared logs"
  ON generation_logs FOR SELECT
  USING (is_shared = true);
