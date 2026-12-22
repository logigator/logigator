import { Injectable } from '@angular/core';
import { IndexedDbStore, RECOVERY_STORE } from '../../storage/indexed-db-store';
import type { ProjectMetadata } from '../project-metadata.store';

/** The unsaved state of one open document. */
export interface RecoveryCopy {
  id: string;
  /** When the copy was written, in epoch ms. */
  lastEdited: number;
  /** The tab that writes this copy; see `TabPresenceService`. */
  tabId: string;
  /** The user chose to decide later, so it no longer opens the dialog. */
  postponed: boolean;
  /** The account a cloud document belongs to; absent for local work. */
  ownerId?: string;
  /**
   * The document's identity and the state it was based on (`version`,
   * `storedAt`), as they were when the copy was written.
   */
  metadata: ProjectMetadata;
  /** What a component editor's document does not carry itself. */
  component?: { symbol: string; description: string };
  /**
   * The native document: `.lgix` bytes, or its bare JSON where the page was
   * about to go away and compressing would have taken too long.
   */
  content: Uint8Array | string;
}

/**
 * Recovery copies in IndexedDB. A copy belongs to the tab named in it, and
 * every change checks that in its own transaction: two tabs can be offered the
 * same copy, and only one may take it.
 */
@Injectable({ providedIn: 'root' })
export class RecoveryCopyStore {
  private readonly _store = new IndexedDbStore<RecoveryCopy>(RECOVERY_STORE);

  list(): Promise<RecoveryCopy[]> {
    return this._store.listByLastEdited();
  }

  /** Resolves `false` if another tab has taken the copy over. */
  write(copy: RecoveryCopy): Promise<boolean> {
    return this._store.update(copy.id, (current) =>
      !current || current.tabId === copy.tabId ? copy : undefined
    );
  }

  /** Deletes the copy if it still belongs to `tabId`. */
  remove(id: string, tabId: string): Promise<boolean> {
    return this._store.update(id, (current) =>
      current?.tabId === tabId ? null : undefined
    );
  }

  /** Moves a copy of tab `from` to another; `undefined` if it was gone. */
  async handOver(
    id: string,
    from: string,
    to: Pick<RecoveryCopy, 'tabId'> &
      Partial<Pick<RecoveryCopy, 'postponed' | 'lastEdited'>>
  ): Promise<RecoveryCopy | undefined> {
    let taken: RecoveryCopy | undefined;
    await this._store.update(id, (current) => {
      taken = current?.tabId === from ? { ...current, ...to } : undefined;
      return taken;
    });
    return taken;
  }

  async postpone(id: string, tabId: string): Promise<void> {
    await this._store.update(id, (current) =>
      current?.tabId === tabId ? { ...current, postponed: true } : undefined
    );
  }
}
