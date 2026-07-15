import { createClient } from '@supabase/supabase-js';

/**
 * Browser/client-side Supabase client — safe to use in Client Components.
 * Uses the public anon key; Row Level Security (PRD section 13.3) enforces access.
 */
export function createBrowserSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

/**
 * Server-only Supabase client using the service role key. Never import this
 * from a Client Component or expose SUPABASE_SERVICE_ROLE_KEY to the browser.
 */
export function createServiceSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}
