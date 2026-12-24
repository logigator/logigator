/**
 * What the service worker and the page agree on, free of either's globals.
 * Every path is absolute: the editor is served under `/editor` only.
 */

/**
 * The address of the start page, without the slash the build's files live
 * behind. It is outside the scope `/editor/sw.js` has by default, so the
 * server has to allow it with `Service-Worker-Allowed`.
 */
export const SCOPE = '/editor';

/** Starts every cache name of the worker, so all of them can be found. */
export const CACHE_PREFIX = 'logigator-editor';

/** Asks the worker to store the screenshots of the documentation. */
export const STORE_SCREENSHOTS = 'store-screenshots';

// What the server holds in browser caches forever, less the source maps.
const HASHED_FILE =
  /^\/editor\/(?:media\/[^/]+|[^/]+-[A-Za-z0-9_-]{8}\.(?:js|css))$/;
const PAGE = /^\/editor(?:\/|$)/;

export type RequestKind = 'page' | 'screenshot' | 'hashed';

interface RequestInfo {
  url: URL;
  sameOrigin: boolean;
  /** `Request.mode`. */
  mode: string;
}

/**
 * What the worker answers a `GET` as; `null` leaves it alone. The scope limits
 * which pages a worker controls, not which of their requests it sees, so the
 * API, uploaded files and other origins all arrive here.
 */
export function requestKind({
  url,
  sameOrigin,
  mode
}: RequestInfo): RequestKind | null {
  if (!sameOrigin) return null;
  if (mode === 'navigate') return PAGE.test(url.pathname) ? 'page' : null;
  if (!HASHED_FILE.test(url.pathname)) return null;
  return url.pathname.endsWith('.webp') ? 'screenshot' : 'hashed';
}
