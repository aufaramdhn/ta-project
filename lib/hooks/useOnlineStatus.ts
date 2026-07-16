'use client';

import { useEffect, useState } from 'react';

const VERIFY_TIMEOUT_MS = 4000;

/**
 * `navigator.onLine` only reflects whether the OS's active network adapter
 * has *a* link — on Windows/Chrome it can report false (or flip briefly)
 * even with working internet (VPNs, some Wi-Fi drivers, captive-portal
 * probes), which showed a misleading "no connection" banner while the user
 * was demonstrably online. To avoid that false positive, an 'offline' event
 * is verified with an actual same-origin request before it flips the flag.
 */
async function isActuallyOffline(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), VERIFY_TIMEOUT_MS);
    await fetch('/', { method: 'HEAD', cache: 'no-store', signal: controller.signal });
    clearTimeout(timer);
    return false;
  } catch {
    return true;
  }
}

/** Per PRD_AI_Tugas_Akhir.md section 15 Phase 4: offline detection. */
export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => {
      isActuallyOffline().then((offline) => {
        if (offline) setIsOnline(false);
      });
    };

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return isOnline;
}
