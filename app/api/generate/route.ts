import { NextResponse } from 'next/server';
import type { GenerationPayload } from '@/tokens/types/domain.types';
import { apiSuccess, apiError } from '@/tokens/types/api.types';
import { validateGenerationPayload } from '@/services/validators/inputValidator';
import { generateBab } from '@/modules/generator/api/generateBab';
import { AiGatewayError } from '@/services/http/errorHandler';

/** POST /api/generate — per docs/API_SPECIFICATION.md. */
export async function POST(request: Request) {
  const body = (await request.json()) as Partial<GenerationPayload>;

  const validation = validateGenerationPayload(body);
  if (!validation.valid) {
    return NextResponse.json(apiError('VALIDATION_ERROR', validation.errors.join('; ')), { status: 400 });
  }

  try {
    const result = await generateBab(body as GenerationPayload);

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
