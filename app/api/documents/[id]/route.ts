import { NextResponse } from 'next/server';
import { apiSuccess, apiError } from '@/tokens/types/api.types';
import { createRequestSupabaseClient } from '@/services/db/supabaseServerClient';
import { deleteDocumentAndFile } from '@/modules/library/api/deleteDocument';

/** DELETE /api/documents/[id] — per PRD_AI_Tugas_Akhir.md section 10.3 functional requirement 7. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createRequestSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(apiError('UNAUTHORIZED', 'Sign in required.'), { status: 401 });
  }

  const { id } = await params;

  try {
    await deleteDocumentAndFile(supabase, id);
    return NextResponse.json(apiSuccess({ deleted: true }));
  } catch {
    return NextResponse.json(apiError('INTERNAL_ERROR', 'Failed to delete document.'), { status: 500 });
  }
}
