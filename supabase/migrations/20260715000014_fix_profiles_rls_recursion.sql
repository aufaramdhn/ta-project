-- Fix: several RLS policies checked "curator/admin" role via a raw
-- `EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN (...))`
-- subquery. Since profiles itself has RLS enabled, evaluating that subquery
-- re-triggers profiles' own policies — including this same policy — causing
-- Postgres error 42P17 "infinite recursion detected in policy for relation
-- profiles". This broke any query that needed a role check (e.g. plain
-- SELECT on documents), not just direct profiles reads.
--
-- Fix: move the role lookup into a SECURITY DEFINER function, which bypasses
-- RLS for its internal query and breaks the recursion.

CREATE OR REPLACE FUNCTION user_has_role(check_user_id UUID, allowed_roles user_role[])
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = check_user_id AND role = ANY(allowed_roles)
  );
$$;

-- profiles
DROP POLICY IF EXISTS "Curators can read all profiles" ON profiles;
CREATE POLICY "Curators can read all profiles"
  ON profiles FOR SELECT
  USING (user_has_role(auth.uid(), ARRAY['curator', 'admin']::user_role[]));

-- documents
DROP POLICY IF EXISTS "Curators can read all verified documents" ON documents;
CREATE POLICY "Curators can read all verified documents"
  ON documents FOR SELECT
  USING (user_has_role(auth.uid(), ARRAY['curator', 'admin']::user_role[]));

DROP POLICY IF EXISTS "Curators can delete any document" ON documents;
CREATE POLICY "Curators can delete any document"
  ON documents FOR DELETE
  USING (user_has_role(auth.uid(), ARRAY['curator', 'admin']::user_role[]));

-- generation_logs
DROP POLICY IF EXISTS "Admins can read all logs" ON generation_logs;
CREATE POLICY "Admins can read all logs"
  ON generation_logs FOR SELECT
  USING (user_has_role(auth.uid(), ARRAY['admin']::user_role[]));

-- audit_logs
DROP POLICY IF EXISTS "Admins read all audit" ON audit_logs;
CREATE POLICY "Admins read all audit"
  ON audit_logs FOR SELECT
  USING (user_has_role(auth.uid(), ARRAY['admin']::user_role[]));
