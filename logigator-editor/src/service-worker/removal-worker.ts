import { CACHE_PREFIX } from './requests';

/**
 * Served as `sw.js` in place of the real worker to take it out of every
 * browser. Deleting `sw.js` would not: browsers keep the worker they have when
 * the update fails.
 *
 * `skipWaiting`, or a broken worker would live on until its last tab closes.
 */
declare const self: ServiceWorkerGlobalScope;

self.addEventListener('install', () => void self.skipWaiting());

self.addEventListener('activate', (event) => event.waitUntil(remove()));

async function remove(): Promise<void> {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith(CACHE_PREFIX))
      .map((name) => caches.delete(name))
  );
  await self.registration.unregister();
}
