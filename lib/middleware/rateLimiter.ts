import type { SupabaseClient } from '@supabase/supabase-js';

const ANONYMOUS_TRIAL_LIMIT = 3;
const TRIAL_ENDPOINT = 'generate_anonymous_trial';

export interface TrialCheckResult {
  allowed: boolean;
  remaining: number;
}

/**
 * Per PRD_AI_Tugas_Akhir.md section 13.2: anonymous users get 3 free
 * generations (tracked by a client-generated anon session id — see
 * lib/utils/anonSession.ts — rather than IP, which is unreliable behind
 * shared NAT/mobile carriers) before requiring login.
 *
 * `supabase` must be the SERVICE ROLE client (services/db/supabaseServerClient.ts).
 * rate_limit_windows has RLS enabled with no policies (migration 000015) —
 * clients must never be trusted to self-report their own usage.
 *
 * Reuses rate_limit_windows with a single never-advanced window per
 * identifier, so the count is a lifetime cap rather than the table's usual
 * rolling per-hour quota. Don't wire cleanup_rate_limit_windows() to an
 * automatic hourly cron without revisiting this — it would reset everyone's
 * trial count every hour.
 */
export async function checkAndConsumeAnonymousTrial(
  supabase: SupabaseClient,
  anonSessionId: string,
): Promise<TrialCheckResult> {
  const { data: existing } = await supabase
    .from('rate_limit_windows')
    .select('id, request_count')
    .eq('identifier', anonSessionId)
    .eq('endpoint', TRIAL_ENDPOINT)
    .maybeSingle();

  if (!existing) {
    await supabase.from('rate_limit_windows').insert({
      identifier: anonSessionId,
      endpoint: TRIAL_ENDPOINT,
      request_count: 1,
    });
    return { allowed: true, remaining: ANONYMOUS_TRIAL_LIMIT - 1 };
  }

  if (existing.request_count >= ANONYMOUS_TRIAL_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  await supabase
    .from('rate_limit_windows')
    .update({ request_count: existing.request_count + 1 })
    .eq('id', existing.id);

  return { allowed: true, remaining: ANONYMOUS_TRIAL_LIMIT - (existing.request_count + 1) };
}
