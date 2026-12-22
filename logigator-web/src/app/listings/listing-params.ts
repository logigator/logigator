import { SEARCH_MAX_LENGTH } from '@logigator/contract';

/** The last page whose one-based number is still an exact integer. */
const LAST_PAGE_INDEX = Number.MAX_SAFE_INTEGER - 1;

/**
 * A `search` parameter as the API accepts it: whoever pasted or crawled the URL
 * is answered with the nearest listing rather than an error. The contract
 * counts code points, so an emoji is one character and is never split.
 */
export function searchText(value: string | null | undefined): string {
  const text = (value ?? '').replaceAll('\0', '').trim();
  if (text.length <= SEARCH_MAX_LENGTH) return text;
  return [...text].slice(0, SEARCH_MAX_LENGTH).join('').trimEnd();
}

/**
 * One-based in the URL, zero-based in the API: a first page called `0` is not
 * something to explain to whoever reads the address bar. Anything that is no
 * page number is the first page.
 */
export function pageIndex(value: string | null): number {
  const page = Number.parseInt(value ?? '', 10);
  return page > 1 ? Math.min(page - 1, LAST_PAGE_INDEX) : 0;
}
