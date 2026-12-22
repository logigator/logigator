import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeIndexedDb } from '../../testing/fake-indexed-db';
import type { IndexedDbStore } from './indexed-db-store';

interface TestRecord {
  id: string;
  lastEdited: number;
}

describe('IndexedDbStore', () => {
  let idb: FakeIndexedDb;
  let store: IndexedDbStore<TestRecord>;

  beforeEach(async () => {
    idb = new FakeIndexedDb();
    vi.stubGlobal('indexedDB', idb);
    // The connection is cached per module instance.
    vi.resetModules();
    const module = await import('./indexed-db-store');
    store = new module.IndexedDbStore<TestRecord>(module.PROJECTS_STORE);
    await store.put({ id: 'a', lastEdited: 1 });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves again after the browser closed the connection unannounced', async () => {
    idb.connections[0].closed = true;

    await store.put({ id: 'b', lastEdited: 2 });

    expect((await store.listByLastEdited()).map((r) => r.id)).toEqual([
      'b',
      'a'
    ]);
    expect(idb.connections).toHaveLength(2);
  });

  it('opens a new connection after a close event', async () => {
    idb.connections[0].closed = true;
    idb.connections[0].onclose?.();

    expect(await store.get('a')).toEqual({ id: 'a', lastEdited: 1 });
    expect(idb.connections).toHaveLength(2);
  });

  it('gives way to another tab that upgrades the database', async () => {
    idb.connections[0].onversionchange?.();

    expect(idb.connections[0].closed).toBe(true);
    expect(await store.get('a')).toEqual({ id: 'a', lastEdited: 1 });
  });

  it('retries once, then reports the failure', async () => {
    const open = idb.open.bind(idb);
    idb.connections[0].closed = true;
    vi.spyOn(idb, 'open').mockImplementation((name) => {
      const request = open(name);
      queueMicrotask(() => (idb.connections.at(-1)!.closed = true));
      return request;
    });

    await expect(store.get('a')).rejects.toThrow('connection is closing');
    expect(idb.connections).toHaveLength(2);
  });

  it('reports a full disk without reconnecting', async () => {
    idb.full = true;

    await expect(store.put({ id: 'b', lastEdited: 2 })).rejects.toMatchObject({
      name: 'QuotaExceededError'
    });
    expect(idb.connections).toHaveLength(1);
  });
});
