import { DashboardShell } from '@/shells/DashboardShell';
import { Typography } from '@/elements/Typography';

/** Placeholder settings screen. Built out in Phase 4 (auth + profile). */
export default function SettingsPage() {
  return (
    <DashboardShell activePath="/settings" pageTitle="Settings">
      <Typography variant="bodySm" className="text-base-400">
        Halaman Settings belum diimplementasikan (Phase 4 di roadmap).
      </Typography>
    </DashboardShell>
  );
}
