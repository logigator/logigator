import { describe, expect, it } from 'vitest';
import { pageQuerySchema, SEARCH_MAX_LENGTH } from '@logigator/contract';
import { pageIndex, searchText } from './listing-params';

const LIMIT = SEARCH_MAX_LENGTH;

/** Whether the API answers the listing instead of refusing its query. */
function accepted(query: { search?: string; page?: number }): boolean {
  return pageQuerySchema.safeParse(query).success;
}

describe('searchText', () => {
  it('keeps a search up to the limit and shortens a longer one', () => {
    const longest = 'a'.repeat(LIMIT);
    expect(searchText(longest)).toBe(longest);
    expect(searchText(`${longest}b`)).toBe(longest);
  });

  it('never splits a character at the limit', () => {
    const before = 'a'.repeat(LIMIT - 1);
    const shortened = searchText(`${before}😀b`);
    expect(shortened).toBe(`${before}😀`);
    expect(() => encodeURIComponent(shortened)).not.toThrow();
  });

  it('drops NUL characters, and the spaces they were hiding', () => {
    expect(searchText('\0 half\0 adder \0')).toBe('half adder');
    expect(searchText('\0')).toBe('');
  });

  it('answers with what the API accepts', () => {
    for (const raw of [
      '😀'.repeat(LIMIT + 1),
      `${'a'.repeat(LIMIT - 1)} b`,
      `\0${'a'.repeat(LIMIT + 1)}`
    ]) {
      expect(accepted({ search: raw })).toBe(false);
      const search = searchText(raw);
      expect(accepted({ search })).toBe(true);
      expect(searchText(search)).toBe(search);
    }
  });
});

describe('pageIndex', () => {
  it('caps a huge page at one the API accepts and the URL can carry', () => {
    for (const value of ['9007199254740993', '9'.repeat(30), '9'.repeat(400)]) {
      const page = pageIndex(value);
      expect(accepted({ page }), value).toBe(true);
      expect(pageIndex(String(page + 1)), value).toBe(page);
    }
  });
});
