import { DashboardShell } from '@/shells/DashboardShell';
import { Typography } from '@/elements/Typography';
import { UploadDropzone, DocumentList } from '@/modules/library';
import { AuthGuard } from '@/modules/auth';

/**
 * Per PRD_AI_Tugas_Akhir.md section 10.3. Browsing the library is public
 * read (section 13.3), but uploading requires a session — documents.uploaded_by
 * is a NOT NULL FK to auth.users, and app/api/ingest/route.ts returns 401
 * without one, so the upload form is guarded rather than left to fail silently.
 */
export default function LibraryPage() {
  return (
    <DashboardShell activePath="/library" pageTitle="Library">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[24rem_1fr]">
        <AuthGuard mode="inline">
          <UploadDropzone />
        </AuthGuard>
        <div className="space-y-4">
          <Typography variant="h3">Dokumen Terindeks</Typography>
          <DocumentList />
        </div>
      </div>
    </DashboardShell>
  );
}
