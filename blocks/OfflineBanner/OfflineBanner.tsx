'use client';

import { useOnlineStatus } from '@/lib/hooks/useOnlineStatus';
import { Typography } from '@/elements/Typography';

/** Fixed top banner shown only while the browser reports offline. */
export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-(--z-toast) bg-warning-500 py-2 text-center">
      <Typography variant="bodyXs" className="text-white">
        Tidak ada koneksi internet. Beberapa fitur mungkin tidak berfungsi.
      </Typography>
    </div>
  );
}
