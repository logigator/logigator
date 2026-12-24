import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { UserResponse } from '@logigator/contract';
import { AddComponentsAction } from '../../actions/actions/add-components.action';
import { Project } from '../../project/project';
import { UserService } from '../../user/user.service';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { makeNot } from '../../../testing/factories';
import { FakeIndexedDb } from '../../../testing/fake-indexed-db';
import {
  FakeLockManager,
  installLocks
} from '../../../testing/fake-lock-manager';
import { makeUser } from '../../../testing/user-fixtures';
import {
  type ProjectMetadata,
  ProjectMetadataStore
} from '../project-metadata.store';
import { type RecoveryCopy, RecoveryCopyStore } from './recovery-copy.store';
import { RecoveryService } from './recovery.service';
import { TabPresenceService } from './tab-presence.service';

const DAY_MS = 24 * 60 * 60 * 1000;

const realSetTimeout = setTimeout;
/** Lets pending promises and compression streams finish, also on fake timers. */
const settle = () => new Promise((resolve) => realSetTimeout(resolve, 20));

describe('RecoveryService', () => {
  let idb: FakeIndexedDb;
  let restoreLocks: () => void;
  let user: ReturnType<typeof signal<UserResponse | null>>;
  let service: RecoveryService;
  let store: RecoveryCopyStore;
  let metadataStore: ProjectMetadataStore;
  /** Registered before the service attaches, as the startup board is. */
  let openedEarly: Project;

  beforeEach(() => {
    idb = new FakeIndexedDb();
    vi.stubGlobal('indexedDB', idb);
    restoreLocks = installLocks(new FakeLockManager());
    user = signal<UserResponse | null>(null);
    configureTestBed([
      {
        provide: UserService,
        useValue: { user, offline: () => false, sessionExpired: vi.fn() }
      }
    ]);
    metadataStore = TestBed.inject(ProjectMetadataStore);
    store = TestBed.inject(RecoveryCopyStore);
    service = TestBed.inject(RecoveryService);
    openedEarly = open();
    service.attach();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    idb.disconnect();
    restoreLocks();
    vi.unstubAllGlobals();
  });

  function open(overrides: Partial<ProjectMetadata> = {}): Project {
    const project = new Project();
    metadataStore.register(project, {
      id: '',
      name: 'Board',
      type: 'project',
      source: 'browser',
      visibility: 'private',
      ...overrides
    });
    return project;
  }

  function edit(project: Project): void {
    project.actionManager.push(new AddComponentsAction([makeNot()]));
  }

  async function flushed(): Promise<RecoveryCopy[]> {
    service.flush();
    await settle();
    return store.list();
  }

  function copyOf(tabId: string, overrides: Partial<RecoveryCopy> = {}) {
    return {
      id: `copy-of-${tabId}`,
      lastEdited: Date.now(),
      tabId,
      postponed: false,
      metadata: {
        id: '',
        name: 'Board',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      },
      content: '{}',
      ...overrides
    } satisfies RecoveryCopy;
  }

  it('writes a copy shortly after an edit, and none for an unchanged board', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    open();
    const project = open({ name: 'Edited' });
    edit(project);

    await vi.advanceTimersByTimeAsync(5000);
    await settle();

    const copies = await store.list();
    expect(copies.map((c) => c.metadata.name)).toEqual(['Edited']);
    expect(
      JSON.parse(await service.contentOf(copies[0])).components
    ).toHaveLength(1);
  });

  it('writes a board that is edited without a pause', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    const project = open();
    for (let i = 0; i < 30; i++) {
      edit(project);
      await vi.advanceTimersByTimeAsync(1000);
    }
    await settle();

    expect(await store.list()).toHaveLength(1);
  });

  it('writes at once when the page is hidden', async () => {
    edit(open());
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');

    document.dispatchEvent(new Event('visibilitychange'));
    await settle();

    expect(await store.list()).toHaveLength(1);
  });

  it('does not write the same state twice', async () => {
    edit(open());
    await flushed();
    const write = vi.spyOn(store, 'write');

    await flushed();

    expect(write).not.toHaveBeenCalled();
  });

  it('waits for a drag session to end', async () => {
    const project = open();
    edit(project);
    project.actionManager.locked = true;
    expect(await flushed()).toHaveLength(0);

    project.actionManager.locked = false;
    expect(await flushed()).toHaveLength(1);
  });

  it('removes the copy once the document is saved', async () => {
    const project = open();
    edit(project);
    expect(await flushed()).toHaveLength(1);

    metadataStore.clearDirty(project);
    await settle();

    expect(await store.list()).toHaveLength(0);
  });

  it('removes the copy when the document is closed while it is being written', async () => {
    const project = open();
    edit(project);
    service.flush();
    metadataStore.remove(project);
    await settle();

    expect(await store.list()).toHaveLength(0);
  });

  it('has no copy while undo has led back to the saved state', async () => {
    const project = open();
    edit(project);
    metadataStore.clearDirty(project);
    edit(project);
    expect(await flushed()).toHaveLength(1);

    project.actionManager.undo();
    expect(await flushed()).toHaveLength(0);

    project.actionManager.undo();
    expect(await flushed()).toHaveLength(1);
  });

  it('drops the copy of the startup board once everything is undone', async () => {
    edit(openedEarly);
    expect(await flushed()).toHaveLength(1);

    openedEarly.actionManager.undo();
    expect(await flushed()).toEqual([]);
  });

  it('keeps the copy through undo when the board changed outside the history', async () => {
    const project = open();
    metadataStore.markDirty(project);
    edit(project);
    project.actionManager.undo();

    expect(await flushed()).toHaveLength(1);
  });

  it('keeps the copy when undo leads behind a save that landed mid-edit', async () => {
    const project = open({ source: 'browser', id: 'doc', storedAt: 1 });
    edit(project);
    await metadataStore.withDirtyGuard(project, async () => {
      edit(project);
      metadataStore.update(project, { storedAt: 2 });
    });
    project.actionManager.undo();
    project.actionManager.undo();

    const [copy] = await flushed();
    expect(copy.metadata.storedAt).toBe(2);
  });

  it('leaves editing alone when the store is full, and recovers', async () => {
    const project = open();
    idb.full = true;
    edit(project);
    expect(await flushed()).toHaveLength(0);
    expect(metadataStore.isDirty(project)).toBe(true);

    idb.full = false;
    expect(await flushed()).toHaveLength(1);
  });

  it('neither lists nor purges the copy of a tab that is still open', async () => {
    const other = new TabPresenceService();
    other.announce();
    await store.write(
      copyOf(other.tabId, { lastEdited: Date.now() - 40 * DAY_MS })
    );

    await service.purgeExpired();
    expect(await service.listAbandoned()).toEqual([]);
    expect(await store.list()).toHaveLength(1);

    other.withdraw();
    await settle();
    expect(await service.listAbandoned()).toHaveLength(1);
  });

  it('purges copies of closed tabs after 30 days, whoever owns them', async () => {
    const cloud = {
      ...copyOf('x').metadata,
      id: 'doc',
      source: 'server'
    } as const;
    await store.write(copyOf('old', { lastEdited: Date.now() - 31 * DAY_MS }));
    await store.write(
      copyOf('old-cloud', {
        lastEdited: Date.now() - 31 * DAY_MS,
        ownerId: 'user-1',
        metadata: cloud
      })
    );
    await store.write(copyOf('new', { lastEdited: Date.now() - 29 * DAY_MS }));

    await service.purgeExpired();

    expect((await store.list()).map((c) => c.tabId)).toEqual(['new']);
  });

  it('shows the copy of a cloud document to its own account only', async () => {
    user.set(makeUser('user-1'));
    edit(open({ id: 'doc', source: 'server', version: 3 }));
    const [copy] = await flushed();
    // The tab that wrote it is gone.
    await store.handOver(copy.id, copy.tabId, { tabId: 'closed-tab' });

    expect(await service.listAbandoned()).toHaveLength(1);
    user.set(makeUser('user-2'));
    expect(await service.listAbandoned()).toEqual([]);
    user.set(null);
    expect(await service.listAbandoned()).toEqual([]);
  });

  it('writes the copy of a cloud document once its account is known', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    edit(open({ id: 'doc', source: 'server', version: 3 }));
    await vi.advanceTimersByTimeAsync(5000);
    await settle();
    expect(await store.list()).toEqual([]);

    user.set(makeUser('user-1'));
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(5000);
    await settle();

    expect((await store.list())[0].ownerId).toBe('user-1');
  });

  it('lets only one tab claim a copy', async () => {
    const offer = copyOf('closed-tab');
    await store.write(offer);

    const claims = await Promise.all([
      service.claim(offer),
      store.handOver(offer.id, offer.tabId, { tabId: 'faster-tab' })
    ]);

    expect(claims.filter(Boolean)).toHaveLength(1);
  });

  it('treats a claimed copy as new until it is given back', async () => {
    const offer = copyOf('closed-tab', {
      postponed: true,
      lastEdited: Date.now() - 29 * DAY_MS
    });
    await store.write(offer);

    const claimed = await service.claim(offer);
    expect(claimed!.postponed).toBe(false);
    expect(claimed!.lastEdited).toBeGreaterThan(Date.now() - DAY_MS);

    await service.release(offer);
    expect(await store.list()).toEqual([offer]);
  });

  it('starts a new copy when another tab took its own over', async () => {
    const project = open();
    edit(project);
    const [copy] = await flushed();
    await store.handOver(copy.id, copy.tabId, { tabId: 'other-tab' });

    edit(project);
    const copies = await flushed();

    expect(copies).toHaveLength(2);
    expect(copies.find((c) => c.id === copy.id)!.content).toEqual(copy.content);
  });
});
