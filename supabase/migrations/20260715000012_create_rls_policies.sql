-- Per docs/DATABASE_MIGRATION_GUIDE.md Step 5.1-5.5.

-- 5.1 Profiles
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Curators can read all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('curator', 'admin')
    )
  );

-- 5.2 Documents
CREATE POLICY "Public documents readable by all"
  ON documents FOR SELECT
  USING (is_public = true AND is_verified = true);

CREATE POLICY "Users can read own documents"
  ON documents FOR SELECT
  USING (uploaded_by = auth.uid());

CREATE POLICY "Curators can read all verified documents"
  ON documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('curator', 'admin')
    )
  );

CREATE POLICY "Authenticated users can upload"
  ON documents FOR INSERT
  WITH CHECK (auth.uid() = uploaded_by);

CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE
  USING (uploaded_by = auth.uid());

CREATE POLICY "Curators can delete any document"
  ON documents FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('curator', 'admin')
    )
  );

CREATE POLICY "Users can update own documents"
  ON documents FOR UPDATE
  USING (uploaded_by = auth.uid());

-- 5.3 Document Chunks
CREATE POLICY "Chunks inherit document visibility"
  ON document_chunks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM documents d
      WHERE d.id = document_chunks.document_id
      AND (d.is_public = true OR d.uploaded_by = auth.uid())
      AND d.is_verified = true
    )
    OR
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role IN ('curator', 'admin')
    )
  );

CREATE POLICY "Chunks insertable by document owner"
  ON document_chunks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents d
      WHERE d.id = document_chunks.document_id
      AND d.uploaded_by = auth.uid()
    )
  );

CREATE POLICY "Chunks deletable by document owner"
  ON document_chunks FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM documents d
      WHERE d.id = document_chunks.document_id
      AND d.uploaded_by = auth.uid()
    )
  );

-- 5.4 Generation Logs
CREATE POLICY "Users read own logs"
  ON generation_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own logs"
  ON generation_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can read all logs"
  ON generation_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- 5.5 Audit Logs
CREATE POLICY "Users read own audit"
  ON audit_logs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Admins read all audit"
  ON audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "System insert audit"
  ON audit_logs FOR INSERT
  WITH CHECK (true); -- Dibatasi di application layer (service role only)
