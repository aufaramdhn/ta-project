import { NextResponse } from 'next/server';
import type { BabId, CitationStyle, DocumentType } from '@/tokens/types/domain.types';
import { apiSuccess, apiError } from '@/tokens/types/api.types';
import { createRequestSupabaseClient } from '@/services/db/supabaseServerClient';
import { ingestDocument } from '@/modules/library/api/ingestDocument';
import { AiGatewayError } from '@/services/http/errorHandler';

interface IngestMetadata {
  title: string;
  description?: string;
  fileType: DocumentType;
  babScope: BabId[] | null;
  faculty?: string;
  department?: string;
  citationStyle?: CitationStyle;
  isPublic?: boolean;
}

/** POST /api/ingest — per docs/API_SPECIFICATION.md (multipart form-data: file + metadata JSON). */
export async function POST(request: Request) {
  const supabase = await createRequestSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(apiError('UNAUTHORIZED', 'Sign in required to upload documents.'), { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file');
  const metadataRaw = formData.get('metadata');

  if (!(file instanceof File) || typeof metadataRaw !== 'string') {
    return NextResponse.json(apiError('VALIDATION_ERROR', '`file` and `metadata` are required.'), { status: 400 });
  }

  let metadata: IngestMetadata;
  try {
    metadata = JSON.parse(metadataRaw);
  } catch {
    return NextResponse.json(apiError('VALIDATION_ERROR', '`metadata` must be valid JSON.'), { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await ingestDocument(supabase, {
      file: buffer,
      fileName: file.name,
      mimeType: file.type,
      uploadedBy: user.id,
      ...metadata,
    });

    return NextResponse.json(
      apiSuccess({ documentId: result.documentId, chunksCreated: result.chunksCreated, status: 'indexed' }),
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AiGatewayError) {
      return NextResponse.json(apiError(error.code, error.message), { status: 400 });
    }
    return NextResponse.json(apiError('INTERNAL_ERROR', 'Unexpected server error.'), { status: 500 });
  }
}
