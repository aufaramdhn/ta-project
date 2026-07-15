import { NextResponse } from 'next/server';
import type { ReviewPayload } from '@/tokens/types/domain.types';
import { apiSuccess, apiError } from '@/tokens/types/api.types';
import { validateReviewPayload } from '@/services/validators/inputValidator';
import { reviewDocument } from '@/modules/reviewer/api/reviewDocument';
import { AiGatewayError } from '@/services/http/errorHandler';

/** POST /api/review — per docs/API_SPECIFICATION.md. */
export async function POST(request: Request) {
  const body = (await request.json()) as Partial<ReviewPayload>;

  const validation = validateReviewPayload(body);
  if (!validation.valid) {
    return NextResponse.json(apiError('VALIDATION_ERROR', validation.errors.join('; ')), { status: 400 });
  }

  try {
    const result = await reviewDocument(body as ReviewPayload);
    return NextResponse.json(apiSuccess(result));
  } catch (error) {
    if (error instanceof AiGatewayError) {
      return NextResponse.json(apiError(error.code, error.message), { status: 502 });
    }
    return NextResponse.json(apiError('INTERNAL_ERROR', 'Unexpected server error.'), { status: 500 });
  }
}
