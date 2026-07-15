import { DashboardShell } from '@/shells/DashboardShell';
import { Typography } from '@/elements/Typography';

/** Placeholder for modules/library (PRD section 10.3). Built out in Phase 2. */
export default function LibraryPage() {
  return (
    <DashboardShell activePath="/library" pageTitle="Library">
      <Typography variant="bodySm" className="text-base-400">
        Modul Library belum diimplementasikan (Phase 2 di roadmap).
      </Typography>
    </DashboardShell>
  );
}
