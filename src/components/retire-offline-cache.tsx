'use client';

import { useEffect } from 'react';

// Retire the previous public PWA: authenticated pages must always reach the server.
export function RetireOfflineCache() {
  useEffect(() => {
    async function retire() {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          registrations
            .filter((registration) =>
              [registration.active, registration.waiting, registration.installing].some(
                (worker) => worker && new URL(worker.scriptURL).pathname === '/sw.js',
              ),
            )
            .map((registration) => registration.unregister()),
        );
      }
      if ('caches' in window) {
        const names = await caches.keys();
        await Promise.all(
          names
            .filter((name) => name.startsWith('unmeta-static-'))
            .map((name) => caches.delete(name)),
        );
      }
    }
    void retire().catch(() => {});
  }, []);

  return null;
}
