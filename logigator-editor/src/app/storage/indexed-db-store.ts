import { getStaticDI } from '../utils/get-di';
import { LoggingService } from '../logging/logging.service';

const LAST_EDITED_INDEX = 'lastEdited';

/** Guarded so a diagnostic can never mask the real IndexedDB rejection. */
function tryLogging(): LoggingService | undefined {
  try {
    return getStaticDI(LoggingService);
  } catch {
    return undefined;
  }
}

/** Object store holding saved projects (`StoredBrowserProject`). */
export const PROJECTS_STORE = 'projects';
/** Object store holding library masters (`StoredBrowserComponent`). */
export const COMPONENTS_STORE = 'components';
/**
 * Maps a master's pre-promotion local id to the server id it was promoted to,
 * so snapshots holding the old id still resolve after an upload-to-cloud.
 */
export const COMPONENT_ID_MAP_STORE = 'componentIdMap';

/** Object store holding recovery copies (`RecoveryCopy`). */
export const RECOVERY_STORE = 'recoveryCopies';

/**
 * One IndexedDB database and its cached connection, which all its
 * {@link IndexedDbStore}s share. Every object store is created on demand; the
 * version is bumped only to create stores and migrates no records.
 */
class EditorDatabase {
  private _connection: Promise<IDBDatabase> | undefined;

  constructor(
    private readonly name: string,
    private readonly version: number,
    private readonly stores: readonly string[]
  ) {}

  /**
   * Runs `op` on the shared connection, once more on a new one if the browser
   * closed the first: Safari does so without always firing `close`. Every `op`
   * has to be safe to repeat.
   */
  async run<R>(op: (db: IDBDatabase) => Promise<R>): Promise<R> {
    const opening = this._open();
    const db = await opening;
    try {
      return await op(db);
    } catch (err) {
      const closed = this._connection !== opening;
      if (!closed && !isConnectionError(err)) throw err;
      if (!closed) {
        this._connection = undefined;
        db.close();
      }
      tryLogging()?.debug(
        `Reopening IndexedDB '${this.name}'`,
        'IndexedDbStore'
      );
      return op(await this._open());
    }
  }

  private _open(): Promise<IDBDatabase> {
    if (this._connection) return this._connection;

    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      // Drops the cached promise so the next call opens a new connection.
      const forget = () => {
        if (this._connection === opening) this._connection = undefined;
      };
      const request = indexedDB.open(this.name, this.version);
      request.onupgradeneeded = () => this._createStores(request.result);
      request.onsuccess = () => {
        const db = request.result;
        db.onclose = forget;
        // Another tab wants to upgrade or delete the database, which waits for
        // every open connection.
        db.onversionchange = () => {
          forget();
          db.close();
        };
        resolve(db);
      };
      request.onerror = () => {
        tryLogging()?.debug(
          `Failed to open IndexedDB '${this.name}': ${request.error?.message}`,
          'IndexedDbStore'
        );
        forget();
        reject(request.error);
      };
    });
    this._connection = opening;
    return opening;
  }

  private _createStores(db: IDBDatabase): void {
    for (const name of this.stores) {
      if (db.objectStoreNames.contains(name)) continue;
      const store = db.createObjectStore(name, { keyPath: 'id' });
      store.createIndex(LAST_EDITED_INDEX, 'lastEdited');
      tryLogging()?.debug(
        `Creating IndexedDB store '${name}' (db v${this.version})`,
        'IndexedDbStore'
      );
    }
  }
}

const EDITOR_DB = new EditorDatabase('logigator-editor', 3, [
  PROJECTS_STORE,
  COMPONENTS_STORE,
  COMPONENT_ID_MAP_STORE
]);

/**
 * A database of its own, so that neither a tab still running an older editor
 * nor a rolled-back release meets a newer version of the one holding the
 * user's projects: the first would block the upgrade, the second fail to open.
 */
const RECOVERY_DB = new EditorDatabase('logigator-editor-recovery', 1, [
  RECOVERY_STORE
]);

/** `UnknownError` is what Safari raises when its database process went away. */
function isConnectionError(err: unknown): boolean {
  const name = (err as { name?: unknown } | null)?.name;
  return name === 'InvalidStateError' || name === 'UnknownError';
}

/**
 * A promise wrapper over one IndexedDB object store keyed by `id`, with a
 * `lastEdited` index for ordered listing. No domain logic: id generation,
 * timestamps and the record shape belong to the typed stores that compose it.
 */
export class IndexedDbStore<T extends { id: string; lastEdited: number }> {
  private readonly _db: EditorDatabase;

  constructor(private readonly storeName: string) {
    this._db = storeName === RECOVERY_STORE ? RECOVERY_DB : EDITOR_DB;
  }

  async get(id: string): Promise<T | undefined> {
    const result = await this._run<T | undefined>('readonly', (store) =>
      store.get(id)
    );
    return result ?? undefined;
  }

  async put(record: T): Promise<void> {
    await this._run('readwrite', (store) => store.put(record));
  }

  async delete(id: string): Promise<void> {
    await this._run('readwrite', (store) => store.delete(id));
  }

  /**
   * Changes one record in a single transaction, so no other tab can get in
   * between. `change` gets the stored record and answers its replacement,
   * `null` to delete it or `undefined` to leave it. Resolves whether it changed
   * anything.
   */
  async update(
    id: string,
    change: (current: T | undefined) => T | null | undefined
  ): Promise<boolean> {
    let changed = false;
    await this._run('readwrite', (store) => {
      const request = store.get(id) as IDBRequest<T | undefined>;
      request.onsuccess = () => {
        const next = change(request.result);
        changed = next !== undefined;
        if (next === null) store.delete(id);
        else if (next !== undefined) store.put(next);
      };
      return request;
    });
    return changed;
  }

  /** Every stored record, newest `lastEdited` first. */
  async listByLastEdited(): Promise<T[]> {
    const all = await this._run<T[]>('readonly', (store) =>
      store.index(LAST_EDITED_INDEX).getAll()
    );
    return all.sort((a, b) => b.lastEdited - a.lastEdited);
  }

  private _run<R>(
    mode: IDBTransactionMode,
    op: (store: IDBObjectStore) => IDBRequest
  ): Promise<R> {
    return this._db.run((db) => this._transact<R>(db, mode, op));
  }

  private _transact<R>(
    db: IDBDatabase,
    mode: IDBTransactionMode,
    op: (store: IDBObjectStore) => IDBRequest
  ): Promise<R> {
    return new Promise<R>((resolve, reject) => {
      const tx = db.transaction(this.storeName, mode);
      const request = op(tx.objectStore(this.storeName));
      // Completion, not request success, so the write is durable first.
      tx.oncomplete = () => resolve(request.result as R);
      const fail = () => {
        // A failed request reports before the transaction has its error.
        const error = tx.error ?? request.error;
        tryLogging()?.debug(
          `IndexedDB ${mode} transaction on '${this.storeName}' failed: ${error?.message}`,
          'IndexedDbStore'
        );
        reject(error);
      };
      tx.onerror = fail;
      tx.onabort = fail;
    });
  }
}
