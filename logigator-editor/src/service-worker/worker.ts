import { setCacheNameDetails } from 'workbox-core';
import {
  cleanupOutdatedCaches,
  getCacheKeyForURL,
  matchPrecache,
  precache,
  type PrecacheEntry
} from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkOnly } from 'workbox-strategies';
import { CACHE_PREFIX, requestKind, STORE_SCREENSHOTS } from './requests';

/**
 * Keeps the editor usable without a connection. The page comes from the
 * network whenever there is one, and the stored copy is the fallback.
 *
 * It never calls `skipWaiting`: activating deletes the previous build's files,
 * which tabs still running that build load their chunks from.
 */
declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: PrecacheEntry[];
};

/** Paths of the documentation's screenshots, filled in by the build. */
declare const SCREENSHOTS: string[];

const NETWORK_TIMEOUT_SECONDS = 3;

setCacheNameDetails({ prefix: CACHE_PREFIX });
const screenshotCache = `${CACHE_PREFIX}-screenshots`;

precache(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Not `NetworkFirst`, which would store what it fetched: a page newer than the
// stored files, or the redirect of a login in front of the site.
registerRoute(
  ({ url, sameOrigin, request }) =>
    requestKind({ url, sameOrigin, mode: request.mode }) === 'page',
  new NetworkOnly({
    networkTimeoutSeconds: NETWORK_TIMEOUT_SECONDS,
    plugins: [{ handlerDidError: () => matchPrecache('index.html') }]
  })
);

// Every cache, not just this worker's own files: a page newer than this worker
// finds what the waiting one has stored already.
registerRoute(
  ({ url, sameOrigin, request }) =>
    requestKind({ url, sameOrigin, mode: request.mode }) === 'hashed',
  async ({ request }) =>
    (await caches.match(request, { ignoreVary: true })) ?? fetch(request)
);

registerRoute(
  ({ url, sameOrigin, request }) =>
    requestKind({ url, sameOrigin, mode: request.mode }) === 'screenshot',
  new CacheFirst({
    cacheName: screenshotCache,
    matchOptions: { ignoreVary: true }
  })
);

// The stored files whose names the next deploy reuses: favicons, manifest.
registerRoute(
  ({ url, sameOrigin }) =>
    sameOrigin && getCacheKeyForURL(url.href) !== undefined,
  new NetworkOnly({
    plugins: [{ handlerDidError: ({ request }) => matchPrecache(request.url) }]
  })
);

self.addEventListener('message', (event) => {
  if (event.data === STORE_SCREENSHOTS) event.waitUntil(storeScreenshots());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(dropOldScreenshots());
});

const screenshotUrls = (): string[] =>
  SCREENSHOTS.map((path) => new URL(path, self.location.href).href);

/** One at a time, so nothing the user waits for has to share the line. */
async function storeScreenshots(): Promise<void> {
  const cache = await caches.open(screenshotCache);
  for (const url of screenshotUrls()) {
    if (await cache.match(url, { ignoreVary: true })) continue;
    try {
      await cache.add(url);
    } catch {
      // Offline, or a build that is gone. The next start asks again.
      return;
    }
  }
}

async function dropOldScreenshots(): Promise<void> {
  const current = new Set(screenshotUrls());
  const cache = await caches.open(screenshotCache);
  for (const { url } of await cache.keys()) {
    if (!current.has(url)) await cache.delete(url);
  }
}
