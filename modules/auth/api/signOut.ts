import { createBrowserSupabaseClient } from '@/services/db/supabaseClient';

export async function signOut() {
  const supabase = createBrowserSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
