import { DashboardShell } from '@/shells/DashboardShell';
import { Typography } from '@/elements/Typography';

/** Placeholder for modules/generator (PRD section 10.1). Built out in Phase 1. */
export default function GeneratorPage() {
  return (
    <DashboardShell activePath="/generator" pageTitle="Generator / BAB 1 - Pendahuluan">
      <Typography variant="bodySm" className="text-base-400">
        Modul Generator belum diimplementasikan (Phase 1 di roadmap).
      </Typography>
    </DashboardShell>
  );
}
