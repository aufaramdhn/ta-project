import { createClient } from '@supabase/supabase-js';

/**
 * Browser/client-side Supabase client — safe to use in Client Components.
 * Uses the public anon key; Row Level Security (PRD section 13.3) enforces access.
 *
 * Server-only clients (request-scoped, service role) live in
 * services/db/supabaseServerClient.ts — kept in a separate file because it
 * imports next/headers, which cannot be bundled into Client Components.
 */
export function createBrowserSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
