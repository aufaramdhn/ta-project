import { NextResponse } from 'next/server';
import type { BabId, DocumentType } from '@/tokens/types/domain.types';
import { apiSuccess } from '@/tokens/types/api.types';
import { createRequestSupabaseClient } from '@/services/db/supabaseServerClient';
import { listDocuments } from '@/services/db/documentRepository';

/** GET /api/documents — per docs/API_SPECIFICATION.md (?fileType=&bab=&faculty=). */
export async function GET(request: Request) {
  const supabase = await createRequestSupabaseClient();
  const url = new URL(request.url);

  const documents = await listDocuments(supabase, {
    fileType: (url.searchParams.get('fileType') as DocumentType) || undefined,
    bab: (url.searchParams.get('bab') as BabId) || undefined,
    faculty: url.searchParams.get('faculty') || undefined,
  });

  return NextResponse.json(
    apiSuccess(
      documents.map((doc) => ({
        id: doc.id,
        title: doc.title,
        fileType: doc.file_type,
        babScope: doc.bab_scope,
        faculty: doc.faculty,
        createdAt: doc.created_at,
      })),
    ),
  );
}
