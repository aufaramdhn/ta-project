import { notFound } from 'next/navigation';
import { Typography } from '@/elements/Typography';
import { createRequestSupabaseClient } from '@/services/db/supabaseServerClient';
import { getSharedGenerationLog } from '@/services/db/generationLogRepository';

const BAB_LABELS: Record<string, string> = {
  bab1: 'BAB 1 - Pendahuluan',
  bab2: 'BAB 2 - Tinjauan Pustaka',
  bab3: 'BAB 3 - Metodologi Penelitian',
  bab4: 'BAB 4 - Hasil dan Pembahasan',
  bab5: 'BAB 5 - Kesimpulan dan Saran',
  review: 'Review',
};

/**
 * Public read-only view of a shared draft (PRD section 15 Phase 5). No auth
 * required — access is gated entirely by knowing the unguessable share_token,
 * enforced by the "Public can read shared logs" RLS policy (is_shared = true).
 */
export default async function SharedGenerationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = await createRequestSupabaseClient();
  const log = await getSharedGenerationLog(supabase, token);

  if (!log) notFound();

  const paragraphs = log.generated_text.split(/\n\n+/).filter(Boolean);

  return (
    <main className="mx-auto max-w-[70ch] space-y-6 px-6 py-16">
      <div className="space-y-1">
        <Typography variant="label" className="text-base-500">
          {BAB_LABELS[log.bab] ?? log.bab}
        </Typography>
        <Typography variant="display">{log.topic}</Typography>
      </div>

      <article aria-label="Hasil generate" className="text-body-lg leading-[1.8] text-base-700">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="indent-[2em] mb-[1.5em] last:mb-0">
            {paragraph}
          </p>
        ))}
      </article>
    </main>
  );
}
