import { NextResponse } from 'next/server';
import type { GenerationPayload } from '@/tokens/types/domain.types';
import { apiSuccess, apiError } from '@/tokens/types/api.types';
import { validateGenerationPayload } from '@/services/validators/inputValidator';
import { generateBab } from '@/modules/generator/api/generateBab';
import { createRequestSupabaseClient, createServiceSupabaseClient } from '@/services/db/supabaseServerClient';
import { checkAndConsumeAnonymousTrial } from '@/lib/middleware/rateLimiter';
import { insertGenerationLog } from '@/services/db/generationLogRepository';
import { AiGatewayError } from '@/services/http/errorHandler';

/**
 * POST /api/generate — per docs/API_SPECIFICATION.md. Anonymous access is
 * allowed here (PRD section 13.2 grants anonymous users a free trial, capped
 * at 3 via the service-role-only rate_limit_windows check below); the
 * request-scoped client still enforces RLS, so RAG retrieval only ever sees
 * public, verified documents for anonymous callers.
 */
export async function POST(request: Request) {
  const body = (await request.json()) as Partial<GenerationPayload>;

  const validation = validateGenerationPayload(body);
  if (!validation.valid) {
    return NextResponse.json(apiError('VALIDATION_ERROR', validation.errors.join('; ')), { status: 400 });
  }

  try {
    const supabase = await createRequestSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const anonSessionId = request.headers.get('x-anon-session-id');
      if (!anonSessionId) {
        return NextResponse.json(
          apiError('ANON_SESSION_REQUIRED', 'x-anon-session-id header is required for anonymous access.'),
          { status: 400 },
        );
      }

      const trial = await checkAndConsumeAnonymousTrial(createServiceSupabaseClient(), anonSessionId);
      if (!trial.allowed) {
        return NextResponse.json(
          apiError('TRIAL_LIMIT_EXCEEDED', 'Batas 3x generate gratis sudah tercapai. Silakan masuk untuk melanjutkan.'),
          { status: 429 },
        );
      }
    }

    const result = await generateBab(supabase, body as GenerationPayload);

    if (user) {
      try {
        await insertGenerationLog(supabase, user.id, body as GenerationPayload, result);
      } catch {
        // History is supplementary — a logging failure shouldn't fail a successful generation.
      }
    }

    return NextResponse.json(
      apiSuccess({
        bab: result.bab,
        generatedText: result.generatedText,
        plagiarismMetrics: result.plagiarismMetrics,
        tokensUsed: result.tokensUsed,
        modelUsed: result.modelUsed,
      }),
    );
  } catch (error) {
    if (error instanceof AiGatewayError) {
      return NextResponse.json(apiError(error.code, error.message), { status: 502 });
    }

    return NextResponse.json(apiError('INTERNAL_ERROR', 'Unexpected server error.'), { status: 500 });
  }
}
