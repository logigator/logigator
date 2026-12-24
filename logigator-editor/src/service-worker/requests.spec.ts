import { describe, expect, it } from 'vitest';
import { requestKind } from './requests';

const ORIGIN = 'https://logigator.com';

function kindOf(address: string, mode = 'cors') {
  const url = new URL(address, ORIGIN);
  return requestKind({ url, sameOrigin: url.origin === ORIGIN, mode });
}

describe('requestKind', () => {
  it.each([
    '/editor',
    '/editor?utm_source=x',
    '/editor/',
    '/editor/local/550e8400-e29b-41d4-a716-446655440000',
    '/editor/share/projects/abc'
  ])('answers a visit to %s with the page', (address) => {
    expect(kindOf(address, 'navigate')).toBe('page');
  });

  // The scope is a prefix, so a worker for `/editor` is asked about these too.
  it.each(['/', '/en', '/editorial', '/api/auth/google', '/files/a.webp'])(
    'leaves a visit to %s alone',
    (address) => {
      expect(kindOf(address, 'navigate')).toBeNull();
    }
  );

  it.each([
    '/editor/main-CH6FYFKV.js',
    '/editor/chunk-9Sa-bOHD.js',
    '/editor/chunk-6XgL7TCB.js',
    '/editor/styles-4FDZTO4S.css',
    '/editor/media/roboto-greek-wght-normal-ZOSIS4T2.woff2'
  ])('serves %s from the stored files', (address) => {
    expect(kindOf(address)).toBe('hashed');
  });

  it('keeps screenshots apart, which are stored only when viewed', () => {
    expect(kindOf('/editor/media/open-file-IEGBDSBB.webp')).toBe('screenshot');
  });

  it.each([
    '/api/user',
    '/api/projects/1/media/main-CH6FYFKV.js',
    '/files/preview/1/open-file-IEGBDSBB.webp',
    '/main-CH6FYFKV.js',
    '/editor/main-CH6FYFKV.js.map',
    '/editor/sw.js',
    '/editor/remove-sw.js',
    'https://u.logigator.com/editor/main-CH6FYFKV.js'
  ])('does not touch %s', (address) => {
    expect(kindOf(address)).toBeNull();
  });
});
