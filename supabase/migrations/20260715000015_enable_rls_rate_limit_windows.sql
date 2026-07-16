-- rate_limit_windows had no RLS at all — with the anon key, any client could
-- read/reset/delete its OWN (or anyone else's) row directly via supabase-js,
-- defeating the anonymous-trial limit entirely (PRD section 13.2). This
-- table must only ever be touched server-side with the service role, which
-- bypasses RLS regardless — so enabling RLS with zero policies here is a
-- deliberate deny-all for anon/authenticated, not an oversight.
ALTER TABLE rate_limit_windows ENABLE ROW LEVEL SECURITY;
