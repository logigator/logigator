type Listener = (() => void) | null;

class FakeRequest {
  result: unknown = undefined;
  error: DOMException | null = null;
  onsuccess: Listener = null;
  onerror: Listener = null;
  onupgradeneeded: Listener = null;
}

type Records = Map<string, { id: string }>;

class FakeObjectStore {
  constructor(
    private readonly tx: FakeTransaction,
    private readonly records: Records
  ) {}

  get(id: string): FakeRequest {
    return this.tx.enqueue(() => structuredClone(this.records.get(id)));
  }

  put(record: { id: string }): FakeRequest {
    // Cloned when called, as the real store does.
    const clone = structuredClone(record);
    return this.tx.enqueue(() => {
      if (this.tx.db.owner.full) {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      }
      this.records.set(clone.id, clone);
    });
  }

  delete(id: string): FakeRequest {
    return this.tx.enqueue(() => void this.records.delete(id));
  }

  index(): { getAll: () => FakeRequest } {
    return {
      getAll: () =>
        this.tx.enqueue(() => structuredClone([...this.records.values()]))
    };
  }
}

class FakeTransaction {
  error: DOMException | null = null;
  oncomplete: Listener = null;
  onerror: Listener = null;
  onabort: Listener = null;
  private readonly _queue: (() => boolean)[] = [];

  constructor(readonly db: FakeConnection) {}

  objectStore(name: string): FakeObjectStore {
    return new FakeObjectStore(this, this.db.stores.get(name)!);
  }

  enqueue(work: () => unknown): FakeRequest {
    const request = new FakeRequest();
    this._queue.push(() => {
      try {
        request.result = work();
      } catch (err) {
        request.error = err as DOMException;
        request.onerror?.();
        this.onerror?.();
        this.error = request.error;
        this.onabort?.();
        return false;
      }
      request.onsuccess?.();
      return true;
    });
    return request;
  }

  /** Runs to completion, requests made by success handlers included. */
  run(): void {
    for (let step = this._queue.shift(); step; step = this._queue.shift()) {
      if (!step()) return;
    }
    this.oncomplete?.();
  }
}

/** One open connection; `closed` makes it refuse transactions. */
export class FakeConnection {
  onclose: Listener = null;
  onversionchange: Listener = null;
  closed = false;

  constructor(
    readonly owner: FakeIndexedDb,
    readonly stores: Map<string, Records>
  ) {}

  readonly objectStoreNames = {
    contains: (name: string) => this.stores.has(name)
  };

  createObjectStore(name: string): { createIndex: () => void } {
    this.stores.set(name, new Map());
    return { createIndex: () => undefined };
  }

  transaction(): FakeTransaction {
    if (this.closed) {
      throw new DOMException(
        'The database connection is closing.',
        'InvalidStateError'
      );
    }
    const tx = new FakeTransaction(this);
    queueMicrotask(() => tx.run());
    return tx;
  }

  close(): void {
    this.closed = true;
  }
}

/**
 * An in-memory `indexedDB` with just what `IndexedDbStore` uses. Install it
 * with `vi.stubGlobal('indexedDB', new FakeIndexedDb())` and `disconnect` it
 * after each test: the connection is cached for the life of the module.
 */
export class FakeIndexedDb {
  readonly connections: FakeConnection[] = [];
  /** Makes every `put` fail as a full disk does. */
  full = false;
  private readonly _databases = new Map<string, Map<string, Records>>();

  /** Closes every connection as the browser does, with the event. */
  disconnect(): void {
    for (const connection of this.connections) {
      connection.closed = true;
      connection.onclose?.();
    }
  }

  open(name: string): FakeRequest {
    const request = new FakeRequest();
    queueMicrotask(() => {
      const created = !this._databases.has(name);
      if (created) this._databases.set(name, new Map());
      const db = new FakeConnection(this, this._databases.get(name)!);
      this.connections.push(db);
      request.result = db;
      if (created) request.onupgradeneeded?.();
      request.onsuccess?.();
    });
    return request;
  }
}
