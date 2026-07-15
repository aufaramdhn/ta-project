import { DashboardShell } from '@/shells/DashboardShell';
import { Typography } from '@/elements/Typography';
import { UploadDropzone, DocumentList } from '@/modules/library';

/** Per PRD_AI_Tugas_Akhir.md section 10.3. */
export default function LibraryPage() {
  return (
    <DashboardShell activePath="/library" pageTitle="Library">
      <div className="grid grid-cols-[24rem_1fr] gap-8">
        <UploadDropzone />
        <div className="space-y-4">
          <Typography variant="h3">Dokumen Terindeks</Typography>
          <DocumentList />
        </div>
      </div>
    </DashboardShell>
  );
}
