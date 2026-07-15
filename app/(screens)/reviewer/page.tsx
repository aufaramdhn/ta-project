import { DashboardShell } from '@/shells/DashboardShell';
import { Typography } from '@/elements/Typography';

/** Placeholder for modules/reviewer (PRD section 10.2). Built out in Phase 3. */
export default function ReviewerPage() {
  return (
    <DashboardShell activePath="/reviewer" pageTitle="Reviewer">
      <Typography variant="bodySm" className="text-base-400">
        Modul Reviewer belum diimplementasikan (Phase 3 di roadmap).
      </Typography>
    </DashboardShell>
  );
}
