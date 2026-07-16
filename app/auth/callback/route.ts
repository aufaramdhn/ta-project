import { NextResponse } from 'next/server';
import { createRequestSupabaseClient } from '@/services/db/supabaseServerClient';

/** Exchanges the magic-link code for a session, per PRD_AI_Tugas_Akhir.md section 13.2. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createRequestSupabaseClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}/generator`);
}
