import { getStaticDI } from '../utils/get-di';
import { LoggingService } from '../logging/logging.service';

const DB_NAME = 'logigator-editor';
const DB_VERSION = 3;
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

let dbPromise: Promise<IDBDatabase> | undefined;

/**
 * Opens the shared editor database, creating every object store on demand. The
 * promise is cached module-wide, so all {@link IndexedDbStore} instances share
 * one connection and one `onupgradeneeded` pass. The version is bumped only to
 * create stores; it migrates no records.
 */
function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  const opening = new Promise<IDBDatabase>((resolve, reject) => {
    // Drops the cached promise so the next call opens a new connection.
    const forget = () => {
      if (dbPromise === opening) dbPromise = undefined;
    };
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      for (const name of [
        PROJECTS_STORE,
        COMPONENTS_STORE,
        COMPONENT_ID_MAP_STORE
      ]) {
        if (!db.objectStoreNames.contains(name)) {
          const store = db.createObjectStore(name, { keyPath: 'id' });
          store.createIndex(LAST_EDITED_INDEX, 'lastEdited');
          tryLogging()?.debug(
            `Creating IndexedDB store '${name}' (db v${DB_VERSION})`,
            'IndexedDbStore'
          );
        }
      }
    };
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
        `Failed to open IndexedDB '${DB_NAME}': ${request.error?.message}`,
        'IndexedDbStore'
      );
      forget();
      reject(request.error);
    };
  });
  dbPromise = opening;
  return opening;
}

/**
 * Runs `op` on the shared connection, once more on a new one if the browser
 * closed the first: Safari does so without always firing `close`. Every `op`
 * has to be safe to repeat.
 */
async function withDatabase<R>(
  op: (db: IDBDatabase) => Promise<R>
): Promise<R> {
  const opening = openDatabase();
  const db = await opening;
  try {
    return await op(db);
  } catch (err) {
    const closed = dbPromise !== opening;
    if (!closed && !isConnectionError(err)) throw err;
    if (!closed) {
      dbPromise = undefined;
      db.close();
    }
    tryLogging()?.debug('Reopening IndexedDB', 'IndexedDbStore');
    return op(await openDatabase());
  }
}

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
  constructor(private readonly storeName: string) {}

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
    return withDatabase((db) => this._transact<R>(db, mode, op));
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
