import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { signal } from '@angular/core';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ConfirmationService, DialogService } from '@logigator/ui';
import type { UserResponse } from '@logigator/contract';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AddComponentsAction } from '../../actions/actions/add-components.action';
import { ComponentProviderService } from '../../components/component-provider.service';
import { CustomComponent } from '../../components/custom/custom-component';
import { CustomComponentRegistry } from '../../components/custom/custom-component-registry.service';
import { ComponentLibraryService } from '../../custom-component/component-library.service';
import { BrowserComponentStore } from '../../persistence/browser/browser-component.store';
import { BrowserProjectStore } from '../../persistence/browser/browser-project.store';
import { ComponentIdMapStore } from '../../persistence/browser/component-id-map.store';
import { PersistenceService } from '../../persistence/persistence.service';
import {
  type ProjectMetadata,
  ProjectMetadataStore
} from '../../persistence/project-metadata.store';
import {
  type RecoveryCopy,
  RecoveryCopyStore
} from '../../persistence/recovery/recovery-copy.store';
import { RecoveryService } from '../../persistence/recovery/recovery.service';
import { Project } from '../../project/project';
import { ProjectService } from '../../project/project.service';
import { UserService } from '../../user/user.service';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { makeNot } from '../../../testing/factories';
import {
  FakeBrowserComponentStore,
  FakeBrowserProjectStore,
  FakeComponentIdMapStore
} from '../../../testing/fake-browser-stores';
import { FakeIndexedDb } from '../../../testing/fake-indexed-db';
import {
  FakeLockManager,
  installLocks
} from '../../../testing/fake-lock-manager';
import { makeUser } from '../../../testing/user-fixtures';
import { expectGzipped, gzippedBody } from '../../../testing/vitest-helpers';
import { RecoveryCoordinatorService } from './recovery-coordinator.service';

const CLOUD_ID = 'c1000000-0000-4000-8000-000000000001';
const PROJECT_URL = `${environment.apiUrl}/api/projects/${CLOUD_ID}`;

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('RecoveryCoordinatorService', () => {
  let idb: FakeIndexedDb;
  let restoreLocks: () => void;
  let user: ReturnType<typeof signal<UserResponse | null>>;
  let coordinator: RecoveryCoordinatorService;
  let recovery: RecoveryService;
  let copies: RecoveryCopyStore;
  let persistence: PersistenceService;
  let metadataStore: ProjectMetadataStore;
  let projectService: ProjectService;
  let registry: CustomComponentRegistry;
  let http: HttpTestingController;
  let projects: FakeBrowserProjectStore;
  let components: FakeBrowserComponentStore;
  let dialogClosed: Subject<void>;
  let openDialog: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    idb = new FakeIndexedDb();
    vi.stubGlobal('indexedDB', idb);
    restoreLocks = installLocks(new FakeLockManager());
    user = signal<UserResponse | null>(makeUser('user-1'));
    projects = new FakeBrowserProjectStore();
    components = new FakeBrowserComponentStore();
    openDialog = vi.fn(() => {
      dialogClosed = new Subject<void>();
      return { onClose: dialogClosed, close: () => dialogClosed.next() };
    });
    configureTestBed([
      {
        provide: UserService,
        useValue: { user, offline: () => false, sessionExpired: vi.fn() }
      },
      { provide: BrowserProjectStore, useValue: projects },
      { provide: BrowserComponentStore, useValue: components },
      { provide: ComponentIdMapStore, useValue: new FakeComponentIdMapStore() },
      { provide: DialogService, useValue: { open: openDialog } }
    ]);
    coordinator = TestBed.inject(RecoveryCoordinatorService);
    recovery = TestBed.inject(RecoveryService);
    copies = TestBed.inject(RecoveryCopyStore);
    persistence = TestBed.inject(PersistenceService);
    metadataStore = TestBed.inject(ProjectMetadataStore);
    projectService = TestBed.inject(ProjectService);
    registry = TestBed.inject(CustomComponentRegistry);
    http = TestBed.inject(HttpTestingController);
    recovery.attach();
    persistence.createAndSetEmptyProject();
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
    idb.disconnect();
    restoreLocks();
    vi.unstubAllGlobals();
  });

  /** An edited document whose tab was closed; answers what the next offers. */
  async function leaveBehind(
    metadata: Partial<ProjectMetadata>,
    fill: (project: Project) => void = () => undefined
  ): Promise<RecoveryCopy> {
    const project = new Project();
    fill(project);
    metadataStore.register(project, {
      id: '',
      name: 'Board',
      type: 'project',
      source: 'browser',
      visibility: 'private',
      ...metadata
    });
    project.actionManager.push(new AddComponentsAction([makeNot()]));
    recovery.flush();
    await settle();
    const [copy] = await copies.list();
    await copies.handOver(copy.id, copy.tabId, { tabId: 'closed-tab' });
    metadataStore.remove(project);
    await settle();
    return (await copies.list())[0];
  }

  function main(): { project: Project; metadata: ProjectMetadata } {
    const project = projectService.mainProject()!;
    return { project, metadata: metadataStore.getMetadata(project)! };
  }

  it('restores a draft with its embedded components and drops the copy on save', async () => {
    const offer = await leaveBehind({ name: 'Draft' }, (project) => {
      const master = registry.createMaster(
        { id: 'gone', name: 'Inner', symbol: 'I', numInputs: 3 },
        'browser'
      );
      const { typeId } = registry.snapshot(master);
      const config = TestBed.inject(ComponentProviderService).getComponent(
        typeId
      )!;
      project.addComponent(config.create({}));
      registry.removeMaster(master);
    });

    expect(await coordinator.restore(offer)).toBe(true);

    const { project, metadata } = main();
    expect(metadata).toMatchObject({ id: '', name: 'Draft' });
    expect(metadataStore.isDirty(project)).toBe(true);
    const custom = [...project.components].find(
      (c) => c instanceof CustomComponent
    )!;
    expect(custom.numInputs).toBe(3);
    expect(await copies.list()).toHaveLength(1);

    await persistence.saveProject(project);
    await settle();
    expect(await copies.list()).toEqual([]);
    expect(projects.records.size).toBe(1);
  });

  it('saves a restored cloud project against the version it was based on', async () => {
    const offer = await leaveBehind({
      id: CLOUD_ID,
      source: 'server',
      version: 4
    });

    const restoring = coordinator.restore(offer);
    await vi.waitFor(() =>
      http
        .expectOne(PROJECT_URL)
        .flush('unreachable', { status: 503, statusText: 'Unavailable' })
    );
    expect(await restoring).toBe(true);
    const { project, metadata } = main();
    expect(metadata).toMatchObject({ id: CLOUD_ID, source: 'server' });

    const saving = persistence.saveProject(project).catch(() => 'refused');
    const put = await expectGzipped(http, PROJECT_URL);
    expect((await gzippedBody(put)).version).toBe(4);
    put.flush(
      { code: 'version_conflict', message: 'stale' },
      { status: 409, statusText: 'Conflict' }
    );
    expect(await saving).toBe('refused');
    await settle();
    expect(await copies.list()).toHaveLength(1);
  });

  it('restores a cloud project deleted since as a draft', async () => {
    const offer = await leaveBehind({
      id: CLOUD_ID,
      source: 'server',
      version: 4
    });

    const restoring = coordinator.restore(offer);
    await vi.waitFor(() =>
      http
        .expectOne(PROJECT_URL)
        .flush(
          { code: 'not_found', message: 'gone' },
          { status: 404, statusText: 'Not Found' }
        )
    );
    await restoring;

    expect(main().metadata).toMatchObject({ id: '', source: 'browser' });
  });

  it('restores onto a local project only while its record is unchanged', async () => {
    const record = await projects.save({ name: 'Local', content: 'stored' });
    const metadata = {
      id: record.id,
      name: 'Local',
      storedAt: record.lastEdited
    };

    await coordinator.restore(await leaveBehind(metadata));
    expect(main().metadata.id).toBe(record.id);
    metadataStore.clearDirty(main().project);
    await settle();

    const offer = await leaveBehind(metadata);
    await projects.save({ id: record.id, name: 'Local', content: 'newer' });
    await coordinator.restore(offer);

    await persistence.saveProject(main().project);
    expect(main().metadata.id).not.toBe(record.id);
    expect(projects.records.get(record.id)!.content).toBe('newer');
  });

  it('restores a component into its editor tab', async () => {
    const record = await components.save({
      version: 2,
      name: 'Adder',
      symbol: 'A',
      description: '',
      numInputs: 0,
      numOutputs: 0,
      labels: [],
      content: '{}'
    });
    const offer = await leaveBehind({
      id: record.id,
      name: 'Adder',
      type: 'comp',
      storedAt: record.lastEdited
    });

    await coordinator.restore(offer);

    const [editor] = projectService.openComponents();
    expect(metadataStore.getMetadata(editor)?.id).toBe(record.id);
    expect(metadataStore.isDirty(editor)).toBe(true);

    await persistence.saveProject(editor);
    expect(components.records.get(record.id)!.version).toBe(3);
  });

  it('keeps the newer circuit of a component whose details an outdated tab edited', async () => {
    const content = {
      version: 1,
      name: 'Adder',
      symbol: 'A',
      description: '',
      numInputs: 0,
      numOutputs: 0,
      labels: []
    };
    const { id, lastEdited } = await components.save({
      ...content,
      content: 'old'
    });
    const masterTypeId = registry.createMaster(
      { id, name: 'Adder', symbol: 'A' },
      'browser'
    );
    const outdated = new Project();
    metadataStore.register(outdated, {
      id,
      name: 'Adder',
      type: 'comp',
      source: 'browser',
      visibility: 'private',
      storedAt: lastEdited
    });
    await components.save({ ...content, id, version: 2, content: 'newer' });
    await TestBed.inject(ComponentLibraryService).updatePersistentMasterDetails(
      registry.getDefinition(masterTypeId)!,
      { name: 'Adder', symbol: 'A', description: 'Edited' }
    );
    const { storedAt } = metadataStore.getMetadata(outdated)!;
    metadataStore.remove(outdated);

    await coordinator.restore(
      await leaveBehind({ id, name: 'Adder', type: 'comp', storedAt })
    );
    await settle();

    expect(components.records.get(id)!.content).toBe('newer');
    expect(components.records.size).toBe(2);
  });

  it('restores a component deleted since as a new library entry', async () => {
    registry.createMaster(
      { id: 'gone', name: 'Adder', symbol: 'A' },
      'browser'
    );
    const offer = await leaveBehind({
      id: 'gone',
      name: 'Adder',
      type: 'comp'
    });

    await coordinator.restore(offer);
    await settle();

    const [record] = components.records.values();
    expect(record).toMatchObject({ name: 'Adder', symbol: 'A' });
    expect(record.id).not.toBe('gone');
    expect(await copies.list()).toEqual([]);
  });

  it('keeps the copy on offer when it cannot be read', async () => {
    const offer = await leaveBehind({});
    await copies.write({ ...offer, content: 'not a circuit' });

    expect(await coordinator.restore(offer)).toBe(false);

    expect(await recovery.listAbandoned()).toHaveLength(1);
  });

  it('keeps the copy when the user will not give up the open project', async () => {
    const offer = await leaveBehind({});
    metadataStore.markDirty(main().project);
    const confirmation = TestBed.inject(ConfirmationService);
    vi.spyOn(confirmation, 'confirm').mockImplementation(({ reject }) => {
      reject?.();
      return confirmation;
    });
    const before = main().project;

    expect(await coordinator.restore(offer)).toBe(false);

    expect(main().project).toBe(before);
    expect(await recovery.listAbandoned()).toHaveLength(1);
  });

  it('opens the dialog once, and offers a postponed copy in the menu only', async () => {
    await leaveBehind({});
    await coordinator.start();
    TestBed.tick();
    await vi.waitFor(() => expect(openDialog).toHaveBeenCalledTimes(1));

    dialogClosed.next();
    await settle();
    user.set(makeUser('user-2'));
    TestBed.tick();
    await settle();

    expect(openDialog).toHaveBeenCalledTimes(1);
    expect(coordinator.offers()).toHaveLength(1);
  });

  it('withdraws the offer of a cloud document when its account signs out', async () => {
    await leaveBehind({ id: CLOUD_ID, source: 'server', version: 4 });
    await coordinator.start();
    TestBed.tick();
    await vi.waitFor(() => expect(coordinator.offers()).toHaveLength(1));

    user.set(null);
    TestBed.tick();

    await vi.waitFor(() => expect(coordinator.offers()).toEqual([]));
  });
});
