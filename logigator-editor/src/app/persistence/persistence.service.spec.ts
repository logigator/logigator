/* eslint-disable @typescript-eslint/no-empty-function */

import type { Mock } from 'vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firstValueFrom, of } from 'rxjs';
import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { TranslationService } from '../translation/translation.service';
import { PersistenceService } from './persistence.service';
import {
  AuthRequiredError,
  ForeignDocumentError,
  isHandledSaveError
} from './persistence-errors';
import { ProjectMetadataStore } from './project-metadata.store';
import { ProjectService } from '../project/project.service';
import { Project } from '../project/project';
import {
  assembleCircuitFile,
  BuiltInComponentType,
  CURRENT_FILE_VERSION,
  CUSTOM_TYPE_ID_BASE,
  encodeLgix,
  InvalidFileError,
  type FileForkAttributionV1,
  type SerializedCircuitBody,
  type SnapshotDefinition
} from '@logigator/core';
import { environment } from '../../environments/environment';
import { LogLevel } from '../logging/log-level.enum';
import { ToastService } from '../logging/toast.service';
import { ProjectDumpService } from './dump/project-dump.service';
import { ComponentLibraryService } from '../custom-component/component-library.service';
import { CustomComponentService } from '../custom-component/custom-component.service';
import { PromotionService } from './promotion.service';
import { BrowserProjectStore } from './browser/browser-project.store';
import { BrowserComponentStore } from './browser/browser-component.store';
import { ComponentIdMapStore } from './browser/component-id-map.store';
import { CircuitFileService } from './file/circuit-file.service';
import type { ImportFailure } from './file/import-error';
import { CustomComponentRegistry } from '../components/custom/custom-component-registry.service';
import { ComponentProviderService } from '../components/component-provider.service';
import { CustomComponent } from '../components/custom/custom-component';
import { Component } from '../components/component';
import { Wire } from '../wires/wire';
import { Point } from 'pixi.js';
import { MoveComponentsAction } from '../actions/actions/move-components.action';
import {
  FakeBrowserComponentStore,
  FakeBrowserProjectStore,
  FakeComponentIdMapStore
} from '../../testing/fake-browser-stores';
import { configureTestBed } from '../../testing/configure-test-bed';
import {
  arrayWithExactContents,
  expectGzipped,
  gzippedBody
} from '../../testing/vitest-helpers';
import { signal } from '@angular/core';
import { isApiError, type UserResponse } from '@logigator/contract';
import { makeUser } from '../../testing/user-fixtures';
import { makeNot } from '../../testing/factories';
import { UserService } from '../user/user.service';
import {
  BoardSnapshotService,
  PreviewEncoding
} from '../rendering/board-snapshot.service';
import { WebpSupportService } from '../rendering/webp-support.service';

/**
 * A stable uuid for a readable label. Every id the API answers with is a uuid,
 * and the editor validates responses, so a fixture id like `'test-uuid'` would
 * describe a response the read path would rightly refuse.
 */
function uuid(label: string): string {
  let hash = 0x9e3779b9;
  for (const char of label) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  const hex = hash.toString(16).padStart(8, '0');
  return `${hex}-0000-4000-8000-${hex}0000`;
}

const PROJECT_URL = (id: string) => `${environment.apiUrl}/api/projects/${id}`;
const PROJECTS_LIST_URL = `${environment.apiUrl}/api/projects`;
const COMPONENTS_URL = `${environment.apiUrl}/api/components`;
const COMPONENTS_PAGE_URL = `${COMPONENTS_URL}?page=0&size=100`;
const COMPONENT_URL = (id: string) =>
  `${environment.apiUrl}/api/components/${id}`;
const SHARE_URL = (kind: string, link: string) =>
  `${environment.apiUrl}/api/share/${kind}/${link}`;
const CLONE_URL = (kind: string, link: string) =>
  `${environment.apiUrl}/api/share/${kind}/${link}/clone`;
const PREVIEW_URL = (kind: 'projects' | 'components', id: string) =>
  `${environment.apiUrl}/api/${kind}/${id}/preview`;

function circuitFields(o: {
  id: string;
  name: string;
  version?: number;
  visibility?: 'private' | 'unlisted' | 'public';
}) {
  return {
    id: o.id,
    name: o.name,
    description: '',
    visibility: o.visibility ?? 'unlisted',
    link: uuid(`${o.id}-link`),
    version: o.version ?? 1,
    componentCount: 0,
    wireCount: 0,
    preview: null,
    createdAt: '2024-01-01T00:00:00.000Z',
    lastEditedAt: '2024-01-01T00:00:00.000Z'
  };
}

/**
 * Built by the same encoder the editor writes files with: a hand-written
 * fixture gets the wire chain and the position deltas subtly wrong.
 */
function circuitDocument(
  name: string,
  body: SerializedCircuitBody = { components: [], wires: [] },
  definitions: SnapshotDefinition[] = []
) {
  return assembleCircuitFile(body, definitions, name).file;
}

/** What an owner's read adds to a summary: no detected languages, no versions. */
const OWNER_TEXT_FIELDS = {
  nameLanguage: null,
  descriptionLanguage: null,
  texts: []
};

function projectSummaryResponse(
  overrides: Partial<{ id: string; name: string; version: number }> = {}
) {
  return circuitFields({
    id: overrides.id ?? uuid('test-uuid'),
    name: overrides.name ?? 'Test',
    version: overrides.version
  });
}

function projectDetailResponse(
  overrides: Partial<{
    id: string;
    name: string;
    version: number;
    body: SerializedCircuitBody;
    attribution: FileForkAttributionV1[];
  }> = {}
) {
  const name = overrides.name ?? 'Test Project';
  return {
    ...projectSummaryResponse({
      id: overrides.id ?? uuid('test-uuid'),
      name,
      version: overrides.version
    }),
    ...OWNER_TEXT_FIELDS,
    document: circuitDocument(name, overrides.body),
    dependencies: [],
    attribution: overrides.attribution ?? []
  };
}

function componentSummaryResponse(
  overrides: Partial<{ id: string; name: string; version: number }> = {}
) {
  return {
    ...circuitFields({
      id: overrides.id ?? uuid('srv-comp'),
      name: overrides.name ?? 'Comp',
      version: overrides.version
    }),
    symbol: 'C',
    numInputs: 0,
    numOutputs: 0,
    labels: []
  };
}

function componentDetailResponse(
  overrides: Partial<{
    id: string;
    name: string;
    version: number;
    body: SerializedCircuitBody;
    definitions: SnapshotDefinition[];
  }> = {}
) {
  const name = overrides.name ?? 'Comp';
  return {
    ...componentSummaryResponse({
      id: overrides.id,
      name,
      version: overrides.version
    }),
    ...OWNER_TEXT_FIELDS,
    document: circuitDocument(name, overrides.body, overrides.definitions),
    dependencies: [],
    attribution: []
  };
}

function shareDetailResponse(
  overrides: Partial<{
    id: string;
    name: string;
    type: 'project' | 'comp';
    attribution: FileForkAttributionV1[];
  }> = {}
) {
  const id = overrides.id ?? uuid('share-uuid');
  const name = overrides.name ?? 'Shared';
  const shared = {
    document: circuitDocument(name),
    dependencies: [],
    attribution: overrides.attribution ?? [],
    author: { id: uuid('author-1'), username: 'alice', avatar: null },
    stars: 0
  };
  return overrides.type === 'comp'
    ? {
        kind: 'component',
        component: componentSummaryResponse({ id, name }),
        ...shared
      }
    : {
        kind: 'project',
        project: projectSummaryResponse({ id, name }),
        ...shared
      };
}

function cloneResponse(kind: 'project' | 'comp', id: string) {
  return kind === 'comp'
    ? {
        kind: 'component',
        component: componentSummaryResponse({ id }),
        dependencies: []
      }
    : {
        kind: 'project',
        project: projectSummaryResponse({ id }),
        dependencies: []
      };
}

function apiError(code: string, message = 'nope') {
  return { code, message };
}

describe('PersistenceService', () => {
  let service: PersistenceService;
  let library: ComponentLibraryService;
  let promotion: PromotionService;
  let metadataStore: ProjectMetadataStore;
  let projectService: ProjectService;
  let httpMock: HttpTestingController;
  let locationGo: Mock;
  let atRoot: boolean;
  let browserStore: FakeBrowserProjectStore;
  let componentStore: FakeBrowserComponentStore;
  let idMapStore: FakeComponentIdMapStore;
  let registry: CustomComponentRegistry;
  let provider: ComponentProviderService;
  // Signed in by default; the session guard would reject the cloud saves most
  // tests exercise. Tests of the guard itself flip it.
  let user: ReturnType<typeof signal<UserResponse | null>>;
  let offline: ReturnType<typeof signal<boolean>>;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    locationGo = vi.fn();
    atRoot = true;
    browserStore = new FakeBrowserProjectStore();
    componentStore = new FakeBrowserComponentStore();
    idMapStore = new FakeComponentIdMapStore();
    user = signal<UserResponse | null>(makeUser('user-1'));
    offline = signal(false);
    configureTestBed([
      {
        provide: UserService,
        useValue: {
          user,
          offline,
          retryIfOffline: vi.fn(),
          sessionExpired: vi.fn()
        }
      },
      {
        provide: Location,
        useValue: {
          path: () => '/',
          isCurrentPathEqualTo: (path: string) => path === '/' && atRoot,
          go: locationGo,
          replaceState: () => undefined,
          subscribe: () => ({ unsubscribe: () => undefined })
        }
      },
      { provide: BrowserProjectStore, useValue: browserStore },
      { provide: BrowserComponentStore, useValue: componentStore },
      { provide: ComponentIdMapStore, useValue: idMapStore },
      {
        provide: TranslationService,
        useValue: {
          translate: vi.fn().mockName('TranslocoService.translate'),
          getActiveLang: () => 'en',
          load: () => of({})
        }
      }
    ]);
    service = TestBed.inject(PersistenceService);
    library = TestBed.inject(ComponentLibraryService);
    promotion = TestBed.inject(PromotionService);
    metadataStore = TestBed.inject(ProjectMetadataStore);
    projectService = TestBed.inject(ProjectService);
    registry = TestBed.inject(CustomComponentRegistry);
    provider = TestBed.inject(ComponentProviderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('createAndSetEmptyProject', () => {
    it('creates an unpersisted browser project, sets as main, and registers metadata', () => {
      const project = service.createAndSetEmptyProject();
      const metadata = metadataStore.getMetadata(project);

      expect(metadata).toBeDefined();
      expect(metadata!.source).toBe('browser');
      expect(metadata!.id).toBe('');
      expect(metadata!.name).toBe('Untitled');
      expect(metadataStore.isDirty(project)).toBe(false);
      expect(projectService.mainProject()).toBe(project);
      expect(browserStore.records.size).toBe(0);
    });

    // The startup's blank draft, for every visit naming no document: the URL
    // is already the root, and a push would leave a Back step to the same page.
    it('leaves the URL alone when the editor is already at its root', () => {
      service.createAndSetEmptyProject();

      expect(locationGo).not.toHaveBeenCalled();
    });

    it('moves the URL to the root from a document', () => {
      atRoot = false;

      service.createAndSetEmptyProject();

      expect(locationGo).toHaveBeenCalledWith('/');
    });
  });

  describe('saveProject', () => {
    it('is a no-op for non-dirty projects (no HTTP call, no storage write)', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('test-uuid'),
        name: 'Test',
        type: 'project',
        source: 'server',
        version: 1,
        visibility: 'unlisted'
      });

      await service.saveProject(project);
      expect(browserStore.records.size).toBe(0);
      // afterEach verify() fails if a request was made.
    });

    it('is a no-op for read-only shares even when dirty', async () => {
      const project = new Project();
      metadataStore.register(
        project,
        {
          id: uuid('share-uuid'),
          name: 'Shared',
          type: 'project',
          source: 'share',
          visibility: 'public'
        },
        false
      );
      metadataStore.markDirty(project);

      await service.saveProject(project);
      expect(browserStore.records.size).toBe(0);
      expect(metadataStore.isDirty(project)).toBe(true);
    });

    it('writes a dirty browser project to storage and clears dirty', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: 'browser-1',
        name: 'Local',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });
      metadataStore.markDirty(project);

      await service.saveProject(project);

      const record = browserStore.records.get('browser-1');
      expect(record).toBeDefined();
      expect(JSON.parse(record!.content).name).toBe('Local');
      expect(metadataStore.isDirty(project)).toBe(false);
    });

    it('offers a file and stays dirty when browser storage fails', async () => {
      const project = service.createAndSetEmptyProject();
      metadataStore.markDirty(project);
      vi.spyOn(browserStore, 'save').mockRejectedValue(new Error('closing'));
      const offer = vi.spyOn(TestBed.inject(ToastService), 'errorWithAction');
      const exported = vi
        .spyOn(service, 'exportProjectToFile')
        .mockResolvedValue();

      await expect(service.saveProject(project)).rejects.toSatisfy(
        isHandledSaveError
      );
      offer.mock.calls[0][2].handler();

      expect(metadataStore.isDirty(project)).toBe(true);
      expect(exported).toHaveBeenCalledWith(project);
    });

    it('promotes a fresh browser draft: generates an id and updates the URL', async () => {
      const project = service.createAndSetEmptyProject();
      metadataStore.markDirty(project);

      await service.saveProject(project);

      const id = metadataStore.getMetadata(project)!.id;
      expect(id).toBeTruthy();
      expect(browserStore.records.has(id)).toBe(true);
      expect(locationGo).toHaveBeenCalledWith(`/local/${id}`);
      expect(metadataStore.isDirty(project)).toBe(false);
    });

    it('PUTs the document against the read version and adopts the new one', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('test-uuid'),
        name: 'Test',
        type: 'project',
        source: 'server',
        version: 4,
        visibility: 'unlisted'
      });
      metadataStore.markDirty(project);

      const promise = service.saveProject(project);

      const req = await expectGzipped(httpMock, PROJECT_URL(uuid('test-uuid')));
      const sent = await gzippedBody(req);
      expect(req.request.method).toBe('PUT');
      expect(sent.version).toBe(4);
      expect(sent.document.version).toBe(CURRENT_FILE_VERSION);
      expect(sent.document.name).toBe('Test');
      req.flush(projectSummaryResponse({ version: 5 }));

      await promise;
      expect(metadataStore.getMetadata(project)!.version).toBe(5);
      expect(metadataStore.isDirty(project)).toBe(false);
    });

    it('deduplicates concurrent saves into a single request', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('test-uuid'),
        name: 'Test',
        type: 'project',
        source: 'server',
        version: 1,
        visibility: 'unlisted'
      });
      metadataStore.markDirty(project);

      const promise1 = service.saveProject(project);
      const promise2 = service.saveProject(project);

      const req = await expectGzipped(httpMock, PROJECT_URL(uuid('test-uuid')));
      req.flush(projectSummaryResponse({ version: 2 }));

      await Promise.all([promise1, promise2]);
      expect(metadataStore.getMetadata(project)!.version).toBe(2);
    });

    describe('when the cloud does not answer', () => {
      async function failSave(project: Project) {
        const offer = vi.spyOn(
          TestBed.inject(ToastService),
          'errorWithActions'
        );
        const promise = service.saveProject(project);
        const req = await expectGzipped(
          httpMock,
          PROJECT_URL(uuid('test-uuid'))
        );
        req.error(new ProgressEvent('error'), { status: 0 });
        await expect(promise).rejects.toSatisfy(isHandledSaveError);
        return offer.mock.calls.at(-1)![2];
      }

      function cloudProject(): Project {
        const project = new Project();
        metadataStore.register(project, {
          id: uuid('test-uuid'),
          name: 'Test',
          type: 'project',
          source: 'server',
          version: 1,
          visibility: 'unlisted'
        });
        metadataStore.markDirty(project);
        return project;
      }

      it('offers a file', async () => {
        const project = cloudProject();
        const exported = vi
          .spyOn(service, 'exportProjectToFile')
          .mockResolvedValue();

        (await failSave(project))[0].handler();

        expect(exported).toHaveBeenCalledWith(project);
      });

      it('offers a browser copy and leaves the cloud project open, unsaved', async () => {
        const project = cloudProject();

        (await failSave(project))[1].handler();
        await vi.waitFor(() => expect(browserStore.records.size).toBe(1));

        const [copy] = browserStore.records.values();
        expect(JSON.parse(copy.content).name).toBe('Test');
        expect(metadataStore.isDirty(project)).toBe(true);
        expect(metadataStore.getMetadata(project)!.source).toBe('server');
      });

      it('updates the copy made before, unless that was edited', async () => {
        const project = cloudProject();
        const save = vi.spyOn(browserStore, 'save');
        const copyAgain = async () => {
          const calls = save.mock.calls.length;
          (await failSave(project))[1].handler();
          await vi.waitFor(() => expect(save).toHaveBeenCalledTimes(calls + 1));
          await save.mock.results.at(-1)!.value;
        };

        await copyAgain();
        await copyAgain();
        expect(browserStore.records.size).toBe(1);

        const [copy] = browserStore.records.values();
        browserStore.records.set(copy.id, {
          ...copy,
          lastEdited: copy.lastEdited + 1000
        });
        await copyAgain();
        expect(browserStore.records.size).toBe(2);
      });
    });

    it('on version_conflict: rejects, keeps the stale version and stays dirty', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('test-uuid'),
        name: 'Test',
        type: 'project',
        source: 'server',
        version: 2,
        visibility: 'unlisted'
      });
      metadataStore.markDirty(project);

      const promise = service.saveProject(project);

      const req = await expectGzipped(httpMock, PROJECT_URL(uuid('test-uuid')));
      req.flush(apiError('version_conflict', 'Somebody else saved first'), {
        status: 409,
        statusText: 'Conflict'
      });

      await expect(promise).rejects.toThrow();
      expect(metadataStore.getMetadata(project)!.version).toBe(2);
      expect(metadataStore.isDirty(project)).toBe(true);
    });

    it('keeps dirty=true when an edit lands during the save (race protection)', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('test-uuid'),
        name: 'Test',
        type: 'project',
        source: 'server',
        version: 1,
        visibility: 'unlisted'
      });
      metadataStore.markDirty(project);

      const promise = service.saveProject(project);

      // An edit landing while the save request is in flight.
      metadataStore.markDirty(project);

      const req = await expectGzipped(httpMock, PROJECT_URL(uuid('test-uuid')));
      req.flush(projectSummaryResponse({ version: 2 }));

      await promise;

      // The version advances, but the concurrent edit keeps it dirty.
      expect(metadataStore.getMetadata(project)!.version).toBe(2);
      expect(metadataStore.isDirty(project)).toBe(true);
    });
  });

  describe('cloud session guard', () => {
    function registerServerProject(): Project {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('test-uuid'),
        name: 'Test',
        type: 'project',
        source: 'server',
        version: 1,
        visibility: 'unlisted'
      });
      metadataStore.markDirty(project);
      return project;
    }

    it('rejects a cloud save while signed out and keeps the project dirty', async () => {
      const project = registerServerProject();
      user.set(null);

      await expect(service.saveProject(project)).rejects.toBeInstanceOf(
        AuthRequiredError
      );
      expect(metadataStore.isDirty(project)).toBe(true);
    });

    it('does not call an unknown user signed out while offline', async () => {
      const error = vi.spyOn(TestBed.inject(ToastService), 'error');
      user.set(null);
      offline.set(true);

      await expect(
        service.saveProject(registerServerProject())
      ).rejects.toBeInstanceOf(AuthRequiredError);
      expect(error).toHaveBeenCalledOnce();
      expect(TestBed.inject(TranslationService).translate).toHaveBeenCalledWith(
        'session.offline'
      );
    });

    it('rejects a cloud save of a document owned by a different account', async () => {
      const project = registerServerProject();
      TestBed.tick(); // stamp the document with user-1

      user.set(makeUser('user-2'));
      await expect(service.saveProject(project)).rejects.toBeInstanceOf(
        ForeignDocumentError
      );
      expect(metadataStore.isDirty(project)).toBe(true);
    });

    it('allows saving again when the original owner signs back in', async () => {
      const project = registerServerProject();
      TestBed.tick();
      user.set(null);
      user.set(makeUser('user-1'));

      const promise = service.saveProject(project);
      const req = await expectGzipped(httpMock, PROJECT_URL(uuid('test-uuid')));
      req.flush(projectSummaryResponse());
      await promise;
      expect(metadataStore.isDirty(project)).toBe(false);
    });

    it('rejects creating new cloud records while signed out', async () => {
      user.set(null);
      await expect(
        service.createServerComponent({
          name: 'C',
          symbol: 'C',
          description: ''
        })
      ).rejects.toBeInstanceOf(AuthRequiredError);
      await expect(
        promotion.saveDraftAsServer(new Project(), 'Draft', 'unlisted')
      ).rejects.toBeInstanceOf(AuthRequiredError);
    });
  });

  describe('clearServerMasters', () => {
    it('removes cloud masters from the registry and palette, keeping snapshots', () => {
      const masterTypeId = registry.createMaster(
        { id: 'cloud-1', name: 'Cloud Gate' },
        'server'
      );
      const snapshot = registry.snapshot(masterTypeId);

      library.clearServerMasters();

      expect(registry.getDefinition(masterTypeId)).toBeUndefined();
      expect(registry.masterTypeIdForId('cloud-1')).toBeUndefined();
      expect(provider.getComponent(masterTypeId)).toBeUndefined();
      // Placed instances wrap snapshots, which must keep resolving.
      expect(registry.getDefinition(snapshot.typeId)).toBeDefined();
      expect(provider.getComponent(snapshot.typeId)).toBeDefined();
    });

    it('keeps a master whose editor tab is open, and leaves browser masters alone', () => {
      const openTypeId = registry.createMaster(
        { id: 'cloud-open', name: 'Open' },
        'server'
      );
      const closedTypeId = registry.createMaster(
        { id: 'cloud-closed', name: 'Closed' },
        'server'
      );
      const browserTypeId = registry.createMaster(
        { id: 'local-1', name: 'Local' },
        'browser'
      );
      const editor = new Project();
      metadataStore.register(editor, {
        id: 'cloud-open',
        name: 'Open',
        type: 'comp',
        source: 'server',
        visibility: 'unlisted'
      });

      library.clearServerMasters();

      expect(registry.getDefinition(openTypeId)).toBeDefined();
      expect(registry.getDefinition(closedTypeId)).toBeUndefined();
      expect(registry.getDefinition(browserTypeId)).toBeDefined();
    });
  });

  describe('loadProject', () => {
    it('loads project, populates metadata, and starts clean', async () => {
      const body: SerializedCircuitBody = {
        components: [
          { type: BuiltInComponentType.NOT, pos: [5, 3], options: {} }
        ],
        wires: []
      };
      const loadPromise = service.loadProject(uuid('test-uuid'));

      const req = httpMock.expectOne(PROJECT_URL(uuid('test-uuid')));
      expect(req.request.method).toBe('GET');
      req.flush(projectDetailResponse({ body, version: 3 }));

      const project = await loadPromise;
      const metadata = metadataStore.getMetadata(project);
      expect(metadata!.id).toBe(uuid('test-uuid'));
      expect(metadata!.version).toBe(3);
      expect(metadata!.source).toBe('server');
      expect(metadataStore.isDirty(project)).toBe(false);
      expect(Array.from(project.components).length).toBe(1);
    });

    it('captures the detail response fork attribution into metadata', async () => {
      const attribution = [
        {
          projectId: uuid('origin-1'),
          projectName: 'Origin',
          authorName: 'alice'
        }
      ];
      const loadPromise = service.loadProject(uuid('fork-uuid'));

      httpMock
        .expectOne(PROJECT_URL(uuid('fork-uuid')))
        .flush(projectDetailResponse({ id: uuid('fork-uuid'), attribution }));

      const project = await loadPromise;
      expect(metadataStore.getMetadata(project)!.attribution).toEqual(
        attribution
      );
    });

    it("leaves attribution unset for a project that is nobody's fork", async () => {
      // The API spells "no lineage" as an empty array, the file format as an
      // absent field; carrying the empty one would make an export claim one.
      const loadPromise = service.loadProject(uuid('plain-uuid'));
      httpMock
        .expectOne(PROJECT_URL(uuid('plain-uuid')))
        .flush(projectDetailResponse({ id: uuid('plain-uuid') }));

      const project = await loadPromise;
      expect(metadataStore.getMetadata(project)!.attribution).toBeUndefined();
    });

    it('rejects when the API returns 404', async () => {
      const loadPromise = service.loadProject('missing');
      const req = httpMock.expectOne(PROJECT_URL('missing'));
      req.flush(apiError('not_found', 'No such project'), {
        status: 404,
        statusText: 'Not Found'
      });
      await expect(loadPromise).rejects.toThrow();
    });
  });

  describe('loadProjectAsMain', () => {
    it('replaces main project and registers it', async () => {
      const promise = service.loadProjectAsMain(uuid('uuid-1'));

      const req = httpMock.expectOne(PROJECT_URL(uuid('uuid-1')));
      req.flush(projectDetailResponse({ id: uuid('uuid-1') }));

      await promise;

      expect(projectService.mainProject()).toBeDefined();
      expect(metadataStore.getMetadata(projectService.mainProject()!)?.id).toBe(
        uuid('uuid-1')
      );
      expect(locationGo).toHaveBeenCalledWith(`/project/${uuid('uuid-1')}`);
    });

    it('skips URL update when skipUrlUpdate=true', async () => {
      const promise = service.loadProjectAsMain(uuid('uuid-1'), {
        skipUrlUpdate: true
      });

      const req = httpMock.expectOne(PROJECT_URL(uuid('uuid-1')));
      req.flush(projectDetailResponse({ id: uuid('uuid-1') }));

      await promise;
      expect(locationGo).not.toHaveBeenCalled();
    });

    it('names the missing connection when the request gets no answer', async () => {
      const error = vi.spyOn(TestBed.inject(ToastService), 'error');
      const promise = service.loadProjectAsMain(uuid('uuid-1'));
      httpMock
        .expectOne(PROJECT_URL(uuid('uuid-1')))
        .error(new ProgressEvent('error'), { status: 0 });
      await promise;

      expect(error).toHaveBeenCalledOnce();
      const { translate } = TestBed.inject(TranslationService);
      expect(translate).toHaveBeenCalledWith('session.offline');
      expect(translate).not.toHaveBeenCalledWith('persistence.loadFailed');
    });

    it('on 404: does not throw and falls back to an empty placeholder', async () => {
      // Opened at the document's own URL, which the fallback moves off.
      atRoot = false;
      const promise = service.loadProjectAsMain('missing');

      const req = httpMock.expectOne(PROJECT_URL('missing'));
      req.flush(apiError('not_found', 'No such project'), {
        status: 404,
        statusText: 'Not Found'
      });

      await promise;

      const main = projectService.mainProject();
      expect(main).toBeDefined();
      expect(metadataStore.getMetadata(main!)?.source).toBe('browser');
      expect(locationGo).toHaveBeenCalledWith('/');
    });

    it('stale loads are discarded with full cleanup (no metadata leak)', async () => {
      const promiseA = service.loadProjectAsMain(uuid('uuid-a'));
      // Starting B before A resolves bumps the race token.
      const promiseB = service.loadProjectAsMain(uuid('uuid-b'));

      httpMock
        .expectOne(PROJECT_URL(uuid('uuid-b')))
        .flush(projectDetailResponse({ id: uuid('uuid-b') }));

      // A is stale: its project must be disposed and its metadata removed.
      httpMock
        .expectOne(PROJECT_URL(uuid('uuid-a')))
        .flush(projectDetailResponse({ id: uuid('uuid-a') }));

      await Promise.all([promiseA, promiseB]);

      const handle = metadataStore.getHandleById(uuid('uuid-a'));
      expect(handle).toBeUndefined();
      expect(metadataStore.getHandleById(uuid('uuid-b'))).toBeDefined();
      expect(projectService.mainProject()).toBe(
        metadataStore.getHandleById(uuid('uuid-b'))!.project
      );
    });
  });

  describe('loadShare / loadShareAsMain', () => {
    it('loadShare returns a non-dirty-tracked project with source=share', async () => {
      const promise = service.loadShare('project', 'link-1');

      const req = httpMock.expectOne(SHARE_URL('project', 'link-1'));
      req.flush(shareDetailResponse({ id: uuid('share-1') }));

      const { project, type } = await promise;
      expect(type).toBe('project');
      const metadata = metadataStore.getMetadata(project)!;
      expect(metadata.source).toBe('share');
      // The fetched-by link is recorded even though the response has none.
      expect(metadata.link).toBe('link-1');
      expect(metadataStore.isDirty(project)).toBe(false);
    });

    it('loadShare captures the share fork attribution into metadata', async () => {
      const attribution = [
        {
          projectId: uuid('origin-1'),
          projectName: 'Origin',
          authorName: 'alice'
        }
      ];
      const promise = service.loadShare('project', 'link-fork');

      httpMock
        .expectOne(SHARE_URL('project', 'link-fork'))
        .flush(shareDetailResponse({ id: uuid('share-1'), attribution }));

      const { project } = await promise;
      expect(metadataStore.getMetadata(project)!.attribution).toEqual(
        attribution
      );
    });

    it('loadShareAsMain swaps main project for project-type shares', async () => {
      const promise = service.loadShareAsMain('project', 'link-1');

      httpMock
        .expectOne(SHARE_URL('project', 'link-1'))
        .flush(shareDetailResponse({ id: uuid('share-1'), type: 'project' }));

      await promise;

      const main = projectService.mainProject();
      expect(metadataStore.getMetadata(main!)?.source).toBe('share');
    });

    it('loadShareAsMain fills the main slot for component-type shares', async () => {
      // A `/share/:linkId` page load creates no blank draft, so a component
      // share opened as a tab would leave the main slot empty.
      const promise = service.loadShareAsMain('component', 'link-comp');

      httpMock
        .expectOne(SHARE_URL('component', 'link-comp'))
        .flush(shareDetailResponse({ id: uuid('comp-1'), type: 'comp' }));

      await promise;

      const main = projectService.mainProject();
      expect(metadataStore.getMetadata(main!)).toEqual(
        expect.objectContaining({
          id: uuid('comp-1'),
          type: 'comp',
          source: 'share'
        })
      );
      expect(projectService.openComponents()).toEqual([]);
    });

    it('defers a not_found to the caller instead of falling back to a draft', async () => {
      // What the legacy kind-free URL asks of the first table: whether the
      // link is even its kind. A `404` there is an answer, so nothing is
      // reported and no blank draft is placed behind it — a second attempt
      // still has to load a document into the main slot.
      const promise = service.loadShareAsMain('project', 'link-1', {
        deferNotFound: true
      });

      httpMock
        .expectOne(SHARE_URL('project', 'link-1'))
        .flush(apiError('not_found'), { status: 404, statusText: 'Not Found' });

      expect(await promise).toEqual({
        loaded: false,
        error: expect.objectContaining({ code: 'not_found' })
      });
      expect(projectService.mainProject()).toBeNull();
    });

    it('reports a failed share load and leaves a blank draft behind', async () => {
      // The last attempt's failure is the failure, and the editor still needs
      // a board to open on: the fallback is what `deferNotFound` suppresses.
      const promise = service.loadShareAsMain('component', 'link-1');

      httpMock
        .expectOne(SHARE_URL('component', 'link-1'))
        .flush(apiError('internal'), {
          status: 500,
          statusText: 'Server Error'
        });

      expect(await promise).toEqual({
        loaded: false,
        error: expect.objectContaining({ code: 'internal' })
      });
      expect(metadataStore.getMetadata(projectService.mainProject()!)).toEqual(
        expect.objectContaining({ source: 'browser', id: '' })
      );
    });
  });

  describe('saveDraftAsLocal', () => {
    it('applies the chosen name, persists to storage, assigns an id and updates the URL', async () => {
      const project = service.createAndSetEmptyProject();
      // A pristine draft is not dirty; the first save persists it anyway.
      expect(metadataStore.isDirty(project)).toBe(false);

      await service.saveDraftAsLocal(project, 'My Local Circuit');

      const metadata = metadataStore.getMetadata(project)!;
      expect(metadata.name).toBe('My Local Circuit');
      expect(metadata.id).toBeTruthy();
      const record = browserStore.records.get(metadata.id);
      expect(record).toBeDefined();
      expect(JSON.parse(record!.content).name).toBe('My Local Circuit');
      expect(locationGo).toHaveBeenCalledWith(`/local/${metadata.id}`);
    });
  });

  describe('saveDraftAsServer', () => {
    it('creates the server project with its circuit in one POST, flips metadata in place and navigates', async () => {
      const project = service.createAndSetEmptyProject();

      const promise = promotion.saveDraftAsServer(
        project,
        'My Server Circuit',
        'public'
      );

      // One round trip: a create carries the document.
      const postReq = await expectGzipped(httpMock, PROJECTS_LIST_URL);
      const sent = await gzippedBody(postReq);
      expect(postReq.request.method).toBe('POST');
      expect(sent.name).toBe('My Server Circuit');
      expect(sent.visibility).toBe('public');
      expect(sent.document.version).toBe(CURRENT_FILE_VERSION);
      postReq.flush({
        ...projectSummaryResponse({ id: uuid('srv-uuid'), version: 1 }),
        visibility: 'public'
      });

      await promise;

      const metadata = metadataStore.getMetadata(project)!;
      expect(metadata.source).toBe('server');
      expect(metadata.id).toBe(uuid('srv-uuid'));
      expect(metadata.name).toBe('My Server Circuit');
      expect(metadata.visibility).toBe('public');
      expect(metadata.version).toBe(1);
      expect(locationGo).toHaveBeenCalledWith(`/project/${uuid('srv-uuid')}`);
      // The live instance is retained, so circuit and undo history survive.
      expect(projectService.mainProject()).toBe(project);
      expect(browserStore.records.size).toBe(0);
    });
  });

  describe('promoteProjectToServer', () => {
    it('uploads the live project, flips metadata, navigates and deletes the browser record', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: 'browser-1',
        name: 'Local',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });
      metadataStore.markDirty(project);
      await service.saveProject(project);
      expect(browserStore.records.has('browser-1')).toBe(true);

      const promise = promotion.promoteProjectToServer(project, 'public');

      const postReq = await expectGzipped(httpMock, PROJECTS_LIST_URL);
      const sent = await gzippedBody(postReq);
      expect(postReq.request.method).toBe('POST');
      expect(sent.name).toBe('Local');
      expect(sent.visibility).toBe('public');
      postReq.flush({
        ...projectSummaryResponse({ id: uuid('srv-uuid') }),
        visibility: 'public'
      });

      await promise;

      const metadata = metadataStore.getMetadata(project)!;
      expect(metadata.source).toBe('server');
      expect(metadata.id).toBe(uuid('srv-uuid'));
      expect(metadata.visibility).toBe('public');
      expect(locationGo).toHaveBeenCalledWith(`/project/${uuid('srv-uuid')}`);
      // Moved, not copied: the old browser record is gone.
      expect(browserStore.records.has('browser-1')).toBe(false);
    });

    it('rejects a fresh draft (no stored id) without any HTTP call', async () => {
      const project = service.createAndSetEmptyProject();
      await expect(
        promotion.promoteProjectToServer(project, 'unlisted')
      ).rejects.toThrow();
    });

    it('carries the lineage inside the uploaded document, so the server can re-link the fork', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: 'browser-1',
        name: 'Fork',
        type: 'project',
        source: 'browser',
        visibility: 'private',
        attribution: [
          { projectId: 'root-id', projectName: 'Root', authorName: 'alice' },
          { projectId: 'parent-id', projectName: 'Parent', authorName: 'bob' }
        ]
      });
      metadataStore.markDirty(project);
      await service.saveProject(project);

      const promise = promotion.promoteProjectToServer(project, 'unlisted');

      const postReq = await expectGzipped(httpMock, PROJECTS_LIST_URL);
      // There is no request field for the fork parent: the claim travels
      // inside the document, and the server checks the chain's last entry (the
      // immediate parent, the chain being root-first) against its own rows.
      expect((await gzippedBody(postReq)).document.attribution).toEqual([
        { projectId: 'root-id', projectName: 'Root', authorName: 'alice' },
        { projectId: 'parent-id', projectName: 'Parent', authorName: 'bob' }
      ]);
      postReq.flush(projectSummaryResponse({ id: uuid('srv-uuid') }));

      await promise;
    });
  });

  describe('uploadStoredProjectToServer', () => {
    it('delegates to the live path when the id is the open project', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: 'browser-1',
        name: 'Local',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });
      metadataStore.markDirty(project);
      await service.saveProject(project);
      projectService.setMainProject(project);

      const promise = promotion.uploadStoredProjectToServer(
        'browser-1',
        'unlisted'
      );

      const postReq = await expectGzipped(httpMock, PROJECTS_LIST_URL);
      const sent = await gzippedBody(postReq);
      expect(sent.name).toBe('Local');
      expect(sent.visibility).toBe('unlisted');
      postReq.flush(projectSummaryResponse({ id: uuid('srv-uuid') }));

      await promise;

      expect(metadataStore.getMetadata(project)!.source).toBe('server');
      expect(browserStore.records.has('browser-1')).toBe(false);
    });

    it('uploads a stored record via a throwaway project and deletes it, leaving the open project untouched', async () => {
      const stored = new Project();
      metadataStore.register(stored, {
        id: 'stored-1',
        name: 'Archived',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });
      metadataStore.markDirty(stored);
      await service.saveProject(stored);
      expect(browserStore.records.has('stored-1')).toBe(true);

      const main = service.createAndSetEmptyProject();

      const promise = promotion.uploadStoredProjectToServer(
        'stored-1',
        'public'
      );

      // The temp path awaits the stored record before it POSTs.
      await Promise.resolve();
      const postReq = await expectGzipped(httpMock, PROJECTS_LIST_URL);
      const sent = await gzippedBody(postReq);
      expect(sent.name).toBe('Archived');
      expect(sent.visibility).toBe('public');
      postReq.flush(projectSummaryResponse({ id: uuid('srv-uuid') }));

      await promise;

      expect(browserStore.records.has('stored-1')).toBe(false);
      expect(projectService.mainProject()).toBe(main);
      expect(metadataStore.getMetadata(main)!.source).toBe('browser');
    });
  });

  describe('a refused upload', () => {
    const storageFull = {
      status: 403,
      statusText: 'Forbidden'
    };
    const tick = () => new Promise((r) => setTimeout(r, 0));
    // Reaches the upload coordinator unwrapped, which picks its message by it.
    const isStorageFull = (err: unknown) => isApiError(err, 'storage_full');

    async function storeLocalComponent(id: string): Promise<number> {
      const circuitFile = TestBed.inject(CircuitFileService);
      await componentStore.save({
        id,
        version: 1,
        name: 'Comp',
        symbol: 'C',
        description: '',
        numInputs: 0,
        numOutputs: 0,
        labels: [],
        content: circuitFile.toJson(new Project(), 'Comp')
      });
      return registry.createMaster(
        { id, symbol: 'C', name: 'Comp' },
        'browser'
      );
    }

    it('keeps the local project when it is refused after a dependency was uploaded', async () => {
      const depTypeId = await storeLocalComponent('local-dep');
      const project = new Project();
      metadataStore.register(project, {
        id: 'browser-1',
        name: 'Local',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });
      metadataStore.markDirty(project);
      await service.saveProject(project);

      const dep = promotion.promoteComponentToServer(depTypeId);
      await tick();
      (await expectGzipped(httpMock, COMPONENTS_URL)).flush(
        componentSummaryResponse({ id: uuid('srv-dep') })
      );
      await dep;

      const upload = promotion.promoteProjectToServer(project, 'public');
      (await expectGzipped(httpMock, PROJECTS_LIST_URL)).flush(
        apiError('storage_full'),
        storageFull
      );

      await expect(upload).rejects.toSatisfy(isStorageFull);
      expect(browserStore.records.has('browser-1')).toBe(true);
      const metadata = metadataStore.getMetadata(project)!;
      expect(metadata.source).toBe('browser');
      expect(metadata.id).toBe('browser-1');
      expect(locationGo).not.toHaveBeenCalled();
      // The dependency that did go up is a cloud component now, still
      // resolvable from the project's stored snapshots by its old id.
      expect(registry.getDefinition(depTypeId)!.source).toBe('server');
      expect(registry.masterTypeIdForId('local-dep')).toBe(depTypeId);
    });

    it('keeps a stored project uploaded through a throwaway copy', async () => {
      const stored = new Project();
      metadataStore.register(stored, {
        id: 'stored-1',
        name: 'Archived',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });
      metadataStore.markDirty(stored);
      await service.saveProject(stored);
      service.createAndSetEmptyProject();

      const upload = promotion.uploadStoredProjectToServer(
        'stored-1',
        'public'
      );
      await Promise.resolve();
      (await expectGzipped(httpMock, PROJECTS_LIST_URL)).flush(
        apiError('storage_full'),
        storageFull
      );

      await expect(upload).rejects.toSatisfy(isStorageFull);
      expect(browserStore.records.has('stored-1')).toBe(true);
    });

    it('keeps the local component and its master', async () => {
      const masterTypeId = await storeLocalComponent('local-1');

      const upload = promotion.promoteComponentToServer(masterTypeId);
      await tick();
      (await expectGzipped(httpMock, COMPONENTS_URL)).flush(
        apiError('storage_full'),
        storageFull
      );

      await expect(upload).rejects.toSatisfy(isStorageFull);
      expect(await componentStore.get('local-1')).toBeDefined();
      expect(registry.getDefinition(masterTypeId)!.source).toBe('browser');
      expect(idMapStore.records.has('local-1')).toBe(false);
    });
  });

  describe('createProject', () => {
    it('POSTs an empty board, sets it as main and updates the URL', async () => {
      const promise = service.createProject(
        'My Project',
        undefined,
        'unlisted'
      );

      // No document: a create without one is an empty board server-side.
      const postReq = await expectGzipped(httpMock, PROJECTS_LIST_URL);
      expect(postReq.request.method).toBe('POST');
      expect(await gzippedBody(postReq)).toEqual({
        name: 'My Project',
        description: undefined,
        visibility: 'unlisted'
      });
      postReq.flush(
        projectSummaryResponse({ id: uuid('new-uuid'), version: 1 })
      );

      const created = await promise;
      expect(created).toBe(uuid('new-uuid'));
      expect(projectService.mainProject()).toBeDefined();
      expect(
        metadataStore.getMetadata(projectService.mainProject()!)!.version
      ).toBe(1);
      expect(locationGo).toHaveBeenCalledWith(`/project/${uuid('new-uuid')}`);
    });

    it('creates with the state the caller chose', async () => {
      const promise = service.createProject('Pub', undefined, 'public');

      const postReq = await expectGzipped(httpMock, PROJECTS_LIST_URL);
      expect((await gzippedBody(postReq)).visibility).toBe('public');
      postReq.flush(projectSummaryResponse({ id: uuid('pub-uuid') }));

      await promise;
    });
  });

  describe('cloneShare', () => {
    it('rejects with AuthRequiredError when the clone needs a session', async () => {
      // Reading a share needs no session — the link is the capability — but
      // cloning writes into an account, and the API is what says so.
      const toast = TestBed.inject(ToastService);
      const error = vi.spyOn(toast, 'error');
      const hint = vi.spyOn(toast, 'infoWithAction');
      const openTab = vi.spyOn(window, 'open').mockReturnValue(null);
      const promise = service.cloneShare('project', 'link-1');

      httpMock
        .expectOne(CLONE_URL('project', 'link-1'))
        .flush(apiError('unauthorized', 'Not signed in'), {
          status: 401,
          statusText: 'Unauthorized'
        });

      await expect(promise).rejects.toEqual(expect.any(AuthRequiredError));
      // Expected, so it is a hint that leads to the sign-in and no error.
      expect(error).not.toHaveBeenCalled();
      hint.mock.calls[0][2].handler();
      expect(openTab).toHaveBeenCalledWith('/login', '_blank', 'noopener');
      openTab.mockRestore();
    });

    it('clones, loads, sets as main, and updates URL', async () => {
      const promise = service.cloneShare('project', 'link-1');

      const clone = httpMock.expectOne(CLONE_URL('project', 'link-1'));
      expect(clone.request.method).toBe('POST');
      clone.flush(cloneResponse('project', uuid('cloned-uuid')));
      // Two async hops (clone, then loadProjectAsMain) before the project GET.
      await Promise.resolve();
      await Promise.resolve();

      httpMock
        .expectOne(PROJECT_URL(uuid('cloned-uuid')))
        .flush(projectDetailResponse({ id: uuid('cloned-uuid') }));

      await promise;
      expect(projectService.mainProject()).toBeDefined();
      expect(metadataStore.getMetadata(projectService.mainProject()!)!.id).toBe(
        uuid('cloned-uuid')
      );
      expect(locationGo).toHaveBeenCalledWith(
        `/project/${uuid('cloned-uuid')}`
      );
    });

    it('reopens a cloned component share as a component', async () => {
      // The copy must reopen as a component so it carries its
      // DefinitionBinding and lands in the component library.
      const tick = () => new Promise((r) => setTimeout(r, 0));
      const promise = service.cloneShare('component', 'link-c');

      httpMock
        .expectOne(CLONE_URL('component', 'link-c'))
        .flush(cloneResponse('comp', uuid('cloned-comp')));
      await tick();

      httpMock
        .expectOne(COMPONENT_URL(uuid('cloned-comp')))
        .flush(componentDetailResponse({ id: uuid('cloned-comp') }));

      await promise;
      expect(metadataStore.getMetadata(projectService.mainProject()!)).toEqual(
        expect.objectContaining({
          id: uuid('cloned-comp'),
          type: 'comp',
          source: 'server'
        })
      );
      expect(locationGo).toHaveBeenCalledWith(
        `/component/${uuid('cloned-comp')}`
      );
    });
  });

  describe('deserialization tolerance', () => {
    it('loadProject silently skips unknown component types', async () => {
      const body: SerializedCircuitBody = {
        components: [
          { type: BuiltInComponentType.NOT, pos: [0, 0], options: {} },
          { type: 999, pos: [5, 5], options: {} }, // no such component
          { type: BuiltInComponentType.NOT, pos: [10, 0], options: {} }
        ],
        wires: []
      };
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      // Tests run at Silent verbosity; raise it so the warning is emitted.
      const originalVerbosity = environment.loggingVerbosity;
      environment.loggingVerbosity = LogLevel.Warn;

      try {
        const promise = service.loadProject(uuid('test-uuid'));
        httpMock
          .expectOne(PROJECT_URL(uuid('test-uuid')))
          .flush(projectDetailResponse({ body }));

        const project = await promise;
        expect(Array.from(project.components).length).toBe(2);
        // LoggingService.warn forwards to
        // console.warn('%c[%s]', style, context, message).
        expect(warnSpy).toHaveBeenCalledWith(
          '%c[%s]',
          'color:#888',
          'circuit-builder',
          expect.stringContaining('Dropped element with unresolved type 999')
        );
      } finally {
        environment.loggingVerbosity = originalVerbosity;
      }
    });
  });

  describe('file import / export', () => {
    it('exportProjectToJson emits the current version and metadata name (source-agnostic)', () => {
      const project = new Project();
      metadataStore.register(project, {
        id: 'server-uuid',
        name: 'My Circuit',
        type: 'project',
        source: 'server',
        visibility: 'unlisted'
      });

      const parsed = JSON.parse(service.exportProjectToJson(project));
      expect(parsed.version).toBe(CURRENT_FILE_VERSION);
      expect(parsed.name).toBe('My Circuit');
      expect(parsed.components).toEqual([]);
      expect(parsed.wires).toBe('');
      expect(parsed.definitions).toEqual([]);
    });

    it('importProjectFromJson persists a clean browser project and navigates to /local/:id', async () => {
      const content = JSON.stringify({
        version: 1,
        name: 'Imported',
        components: [{ type: 1, pos: [2, 3], options: {} }],
        wires: '',
        definitions: []
      });

      const project = await service.importProjectFromJson(content);
      const metadata = metadataStore.getMetadata(project);

      expect(projectService.mainProject()).toBe(project);
      expect(metadata!.source).toBe('browser');
      expect(metadata!.id).toBeTruthy();
      expect(metadata!.name).toBe('Imported');
      expect(metadataStore.isDirty(project)).toBe(false);
      expect(Array.from(project.components).length).toBe(1);

      expect(browserStore.records.has(metadata!.id)).toBe(true);
      expect(locationGo).toHaveBeenCalledWith(`/local/${metadata!.id}`);
    });

    it('carries fork attribution through export → import → stored blob', async () => {
      const lineage = [
        {
          projectId: uuid('origin-1'),
          projectName: 'Origin',
          authorName: 'alice'
        }
      ];
      const fork = new Project();
      metadataStore.register(fork, {
        id: 'server-uuid',
        name: 'My Fork',
        type: 'project',
        source: 'server',
        visibility: 'unlisted',
        attribution: lineage
      });

      const exported = service.exportProjectToJson(fork);
      expect(JSON.parse(exported).attribution).toEqual(lineage);

      const imported = await service.importProjectFromJson(exported);
      const metadata = metadataStore.getMetadata(imported)!;
      expect(metadata.attribution).toEqual(lineage);
      const record = browserStore.records.get(metadata.id)!;
      expect(JSON.parse(record.content).attribution).toEqual(lineage);
    });

    it('importProjectFromJson rejects on an unreadable file (and stores nothing)', async () => {
      await expect(
        service.importProjectFromJson('{not json')
      ).rejects.toThrowError(InvalidFileError);
      expect(browserStore.records.size).toBe(0);
    });

    it('importProjectFromJson warns the user once when customs are skipped', async () => {
      const toast = TestBed.inject(ToastService);
      const warnSpy = vi.spyOn(toast, 'warn').mockImplementation(() => {});
      // A custom-range element with no embedded definition: it drops, and the
      // skip must surface as one toast.
      const content = JSON.stringify({
        version: 1,
        name: 'Partial',
        components: [
          { type: CUSTOM_TYPE_ID_BASE, pos: [0, 0], options: {} },
          { type: 1, pos: [2, 3], options: {} }
        ],
        wires: '',
        definitions: []
      });

      const project = await service.importProjectFromJson(content);

      expect(Array.from(project.components).length).toBe(1);
      expect(warnSpy).toHaveBeenCalledTimes(1);
    });

    it('refuses to export a borrowed share to a file', async () => {
      const project = new Project();
      metadataStore.register(
        project,
        {
          id: 'shared-uuid',
          name: 'Borrowed',
          type: 'project',
          source: 'share',
          visibility: 'unlisted'
        },
        false
      );

      await expect(service.exportProjectToFile(project)).rejects.toThrow();
    });

    it('importProjectFromFile reads a gzipped .lgix container', async () => {
      const json = JSON.stringify({
        version: 1,
        name: 'Zipped',
        components: [{ type: 1, pos: [2, 3], options: {} }],
        wires: '',
        definitions: []
      });
      const bytes = await encodeLgix(json);

      const project = await service.importProjectFromFile(bytes.buffer);
      const metadata = metadataStore.getMetadata(project);

      expect(metadata!.name).toBe('Zipped');
      expect(metadata!.source).toBe('browser');
      expect(Array.from(project.components).length).toBe(1);
      expect(browserStore.records.has(metadata!.id)).toBe(true);
    });

    it('importProjectFromFile falls back to plain JSON without the magic bytes', async () => {
      const json = JSON.stringify({
        version: 1,
        name: 'Plain',
        components: [],
        wires: '',
        definitions: []
      });
      const data = new TextEncoder().encode(json).buffer;

      const project = await service.importProjectFromFile(data);

      expect(metadataStore.getMetadata(project)!.name).toBe('Plain');
    });

    it('importProjectFromFile says what is wrong with a file it cannot read', async () => {
      const lgix = await encodeLgix('{"version":1}');
      const cases: [Uint8Array<ArrayBuffer>, ImportFailure][] = [
        [new Uint8Array(lgix.subarray(0, lgix.length - 8)), 'damaged'],
        [new TextEncoder().encode('<circuit/>'), 'foreign'],
        [new TextEncoder().encode('{"version":99,"components":[]}'), 'newer']
      ];
      for (const [bytes, failure] of cases) {
        await expect(
          service.importProjectFromFile(bytes.buffer)
        ).rejects.toMatchObject({ name: 'ImportError', failure });
      }
      expect(browserStore.records.size).toBe(0);
    });
  });

  describe('Project Dump', () => {
    let dumpService: ProjectDumpService;

    beforeEach(() => {
      dumpService = TestBed.inject(ProjectDumpService);
    });

    it('round-trips element ids and the undo history', async () => {
      const source = await service.importProjectFromJson(
        JSON.stringify({
          version: 1,
          name: 'Dumpee',
          components: [
            { type: 1, pos: [2, 3], options: {} },
            { type: 1, pos: [5, 6], options: {} }
          ],
          wires: '0,0:e4',
          definitions: []
        })
      );

      const movedId = Array.from(source.components)[0].id;
      source.actionManager.push(
        new MoveComponentsAction([
          {
            id: movedId,
            oldPos: new Point(2, 3),
            newPos: new Point(9, 9)
          }
        ])
      );
      const sourceComponentIds = Array.from(source.components).map((c) => c.id);
      const sourceWireIds = Array.from(source.wires).map((w) => w.id);

      const dumpJson = JSON.stringify(dumpService.buildDump(source));
      const restored = await dumpService.importDump(dumpJson);

      // The native format drops ids on load, so they are re-stamped; the
      // encoders reorder elements, so compare as sets.
      expect(Array.from(restored.components).map((c) => c.id)).toEqual(
        arrayWithExactContents(sourceComponentIds)
      );
      expect(Array.from(restored.wires).map((w) => w.id)).toEqual(
        arrayWithExactContents(sourceWireIds)
      );

      expect(restored.actionManager.history.length).toBe(1);
      expect(restored.actionManager.pointer).toBe(1);

      // The restored action targets the re-stamped element.
      const moved = restored.getComponentById(movedId)!;
      expect([moved.position.x, moved.position.y]).toEqual([9, 9]);
      restored.actionManager.undo();
      expect([moved.position.x, moved.position.y]).toEqual([2, 3]);
    });

    it('re-stamps element ids by geometry when the encoders reorder', async () => {
      // Both fixtures decode into an insertion order that differs from the
      // encoders' emission order: the wire at (10,10) precedes the run at
      // (0,0), and the component at (5,6) the one at (2,3). A document may
      // carry its block in any order — the sort is the encoder's choice, and
      // decoding is a prefix sum — so this one carries the reverse of it.
      const source = await service.importProjectFromJson(
        JSON.stringify({
          version: CURRENT_FILE_VERSION,
          name: 'Dumpee',
          components: [{ type: 1, x: [5, -3], y: [6, -3] }],
          wires: '10,10:e4;-10,-10:e4s3',
          definitions: []
        })
      );
      const wireGeometry = (w: Wire) =>
        `${Math.floor(w.position.x)},${Math.floor(w.position.y)},${w.direction},${w.length}`;
      const compGeometry = (c: Component) => `${c.position.x},${c.position.y}`;
      const sourceWireIds = new Map(
        Array.from(source.wires).map((w) => [wireGeometry(w), w.id])
      );
      const sourceComponentIds = new Map(
        Array.from(source.components).map((c) => [compGeometry(c), c.id])
      );

      const restored = await dumpService.importDump(
        JSON.stringify(dumpService.buildDump(source))
      );

      const restoredWires = Array.from(restored.wires);
      const restoredComponents = Array.from(restored.components);
      expect(restoredWires).toHaveLength(3);
      expect(restoredComponents).toHaveLength(2);
      expect(restoredWires.map((w) => w.id)).not.toEqual(
        Array.from(source.wires).map((w) => w.id)
      );
      expect(restoredComponents.map((c) => c.id)).not.toEqual(
        Array.from(source.components).map((c) => c.id)
      );
      // Reordered relative to the source, but the ids travel with geometry.
      for (const w of restoredWires) {
        expect(w.id).toBe(sourceWireIds.get(wireGeometry(w)));
      }
      for (const c of restoredComponents) {
        expect(c.id).toBe(sourceComponentIds.get(compGeometry(c)));
      }
    });

    it('skips id/history restore when the element count changed', async () => {
      const source = await service.importProjectFromJson(
        JSON.stringify({
          version: 1,
          name: 'Dumpee',
          components: [{ type: 1, pos: [2, 3], options: {} }],
          wires: '',
          definitions: []
        })
      );
      source.actionManager.push(
        new MoveComponentsAction([
          {
            id: Array.from(source.components)[0].id,
            oldPos: new Point(2, 3),
            newPos: new Point(9, 9)
          }
        ])
      );

      // An id list that no longer lines up with the body.
      const dump = dumpService.buildDump(source);
      dump.componentIds = [...dump.componentIds, 999];
      const restored = await dumpService.importDump(JSON.stringify(dump));

      expect(Array.from(restored.components).length).toBe(1);
      expect(restored.actionManager.history.length).toBe(0);
    });

    it('restores a history entry with more moves than a spread call can carry', async () => {
      // The dump is what the bug-report dialog attaches, so it is taken from
      // exactly the boards big enough to have broken. 70,000 is above V8's
      // `new F(...arr)` ceiling of 62,302, which is what used to make both the
      // move itself and the restore of its dump throw `RangeError`.
      const entryCount = 70_000;
      const source = await service.importProjectFromJson(
        JSON.stringify({
          version: 1,
          name: 'Dumpee',
          components: [{ type: 1, pos: [2, 3], options: {} }],
          wires: '',
          definitions: []
        })
      );
      const movedId = Array.from(source.components)[0].id;
      // register, not push: only the first entry names a real component, and
      // the point of the spec is the size the codec carries.
      source.actionManager.register(
        new MoveComponentsAction(
          Array.from({ length: entryCount }, (_, i) => ({
            id: i === 0 ? movedId : movedId + i,
            oldPos: new Point(2, 3),
            newPos: new Point(9, 9)
          }))
        )
      );

      const restored = await dumpService.importDump(
        JSON.stringify(dumpService.buildDump(source))
      );

      expect(restored.actionManager.history.length).toBe(1);
      const entry = restored.actionManager.history[0].serialize();
      expect(entry.type).toBe('moveComponents');
      expect(entry.type === 'moveComponents' ? entry.entries.length : -1).toBe(
        entryCount
      );

      // The restored entries are live, not just counted: the one that names a
      // real component drives it. `register` recorded without applying, so the
      // undo leaves it where it is and the redo is what has to move it.
      const moved = restored.getComponentById(movedId)!;
      restored.actionManager.undo();
      expect([moved.position.x, moved.position.y]).toEqual([2, 3]);
      restored.actionManager.redo();
      expect([moved.position.x, moved.position.y]).toEqual([9, 9]);
    });
  });

  describe('browser projects', () => {
    it('loadLocalProject reads a stored circuit and registers it as a browser project', async () => {
      const imported = await service.importProjectFromJson(
        JSON.stringify({
          version: 1,
          name: 'Seed',
          components: [{ type: 1, pos: [4, 4], options: {} }],
          wires: '',
          definitions: []
        })
      );
      const id = metadataStore.getMetadata(imported)!.id;

      const project = await service.loadLocalProject(id);
      const metadata = metadataStore.getMetadata(project);

      expect(metadata!.source).toBe('browser');
      expect(metadata!.id).toBe(id);
      expect(metadata!.name).toBe('Seed');
      expect(Array.from(project.components).length).toBe(1);
    });

    it('loadLocalProject rejects when no record exists', async () => {
      await expect(service.loadLocalProject('nope')).rejects.toThrow();
    });

    it('says why a local project can be missing, and leaves a blank board', async () => {
      const translate = vi.spyOn(
        TestBed.inject(TranslationService),
        'translate'
      );

      await service.loadLocalProjectAsMain('cleared');

      expect(translate).toHaveBeenCalledWith('persistence.localProjectMissing');
      expect(translate).not.toHaveBeenCalledWith('persistence.loadFailed');
      expect(projectService.mainProject()).not.toBeNull();
    });

    it('loadLocalProjectAsMain sets the project as main and updates the URL', async () => {
      const record = await browserStore.save({
        name: 'Stored',
        content: JSON.stringify({
          version: 1,
          name: 'Stored',
          components: [],
          wires: '',
          definitions: []
        })
      });

      await service.loadLocalProjectAsMain(record.id);

      const main = projectService.mainProject();
      expect(main).toBeDefined();
      expect(metadataStore.getMetadata(main!)!.id).toBe(record.id);
      expect(locationGo).toHaveBeenCalledWith(`/local/${record.id}`);
    });

    it('listBrowserProjects returns stored summaries', async () => {
      await browserStore.save({ name: 'One', content: '{}' });
      await browserStore.save({ name: 'Two', content: '{}' });

      const list = await service.listBrowserProjects();
      expect(list.map((p) => p.name).sort()).toEqual(['One', 'Two']);
    });

    it('renameBrowserProject rewrites both the summary column and the blob name', async () => {
      const record = await browserStore.save({
        name: 'Old',
        content: JSON.stringify({
          version: 1,
          name: 'Old',
          components: [],
          wires: '',
          definitions: []
        })
      });

      await service.renameBrowserProject(record.id, 'New');

      const stored = browserStore.records.get(record.id)!;
      expect(stored.name).toBe('New');
      const parsed = JSON.parse(stored.content);
      expect(parsed.name).toBe('New');
      // A rename rewrites the name and nothing else, so an older blob stays at
      // the version it was stored at until something re-encodes it.
      expect(parsed.version).toBe(1);

      // Reopening reads the blob, not the summary column.
      const reopened = await service.loadLocalProject(record.id);
      expect(metadataStore.getMetadata(reopened)!.name).toBe('New');
    });

    it('renameBrowserProject syncs the metadata of an already-open project', async () => {
      const record = await browserStore.save({
        name: 'Open',
        content: JSON.stringify({
          version: 1,
          name: 'Open',
          components: [],
          wires: '',
          definitions: []
        })
      });
      await service.loadLocalProjectAsMain(record.id);
      const project = projectService.mainProject()!;
      expect(metadataStore.getMetadata(project)!.name).toBe('Open');

      await service.renameBrowserProject(record.id, 'Renamed');

      expect(metadataStore.getMetadata(project)!.name).toBe('Renamed');
    });

    it('renameBrowserProject rejects when no record exists', async () => {
      await expect(service.renameBrowserProject('nope', 'x')).rejects.toThrow();
    });
  });

  describe('renameProject (server)', () => {
    it('PATCHes the new name and syncs an open project', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('srv-1'),
        name: 'Before',
        type: 'project',
        source: 'server',
        version: 2,
        visibility: 'unlisted'
      });

      const promise = firstValueFrom(
        service.renameProject(uuid('srv-1'), 'After')
      );

      const req = httpMock.expectOne(PROJECT_URL(uuid('srv-1')));
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ name: 'After' });
      req.flush(
        projectSummaryResponse({ id: uuid('srv-1'), name: 'After', version: 3 })
      );

      await promise;
      const metadata = metadataStore.getMetadata(project)!;
      expect(metadata.name).toBe('After');
      // A rename bumps the counter, and the next save must present the new
      // one.
      expect(metadata.version).toBe(3);
    });

    it('keeps the held version when somebody else saved before the rename', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('srv-1'),
        name: 'Before',
        type: 'project',
        source: 'server',
        version: 2,
        visibility: 'unlisted'
      });

      const promise = firstValueFrom(
        service.renameProject(uuid('srv-1'), 'After')
      );
      httpMock.expectOne(PROJECT_URL(uuid('srv-1'))).flush(
        projectSummaryResponse({
          id: uuid('srv-1'),
          name: 'After',
          version: 4
        })
      );
      await promise;

      // The next save has to be refused rather than overwrite their circuit.
      expect(metadataStore.getMetadata(project)).toMatchObject({
        name: 'After',
        version: 2
      });
    });
  });

  describe('renameOpenProject', () => {
    it('PATCHes a server project', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('srv-1'),
        name: 'Before',
        type: 'project',
        source: 'server',
        version: 2,
        visibility: 'unlisted'
      });

      const promise = service.renameOpenProject(project, 'After');

      const req = httpMock.expectOne(PROJECT_URL(uuid('srv-1')));
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({ name: 'After' });
      req.flush(projectSummaryResponse({ id: uuid('srv-1'), name: 'After' }));

      await promise;
      expect(metadataStore.getMetadata(project)!.name).toBe('After');
    });

    it('rewrites the stored blob of a saved browser project', async () => {
      const record = await browserStore.save({
        name: 'Old',
        content: JSON.stringify({
          version: 1,
          name: 'Old',
          components: [],
          wires: '',
          definitions: []
        })
      });
      const project = await service.loadLocalProject(record.id);

      await service.renameOpenProject(project, 'New');

      expect(
        JSON.parse(browserStore.records.get(record.id)!.content).name
      ).toBe('New');
      expect(metadataStore.getMetadata(project)!.name).toBe('New');
    });

    it('updates only in-memory metadata for a never-saved draft', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: '',
        name: 'Untitled',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });

      await service.renameOpenProject(project, 'Draft name');

      expect(metadataStore.getMetadata(project)!.name).toBe('Draft name');
      expect(browserStore.records.size).toBe(0);
    });

    it('is a no-op for read-only shares', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: 'shr-1',
        name: 'Shared',
        type: 'project',
        source: 'share',
        visibility: 'unlisted'
      });

      await service.renameOpenProject(project, 'Nope');

      expect(metadataStore.getMetadata(project)!.name).toBe('Shared');
      httpMock.verify();
    });

    it('is a no-op for component editors', async () => {
      const project = new Project();
      metadataStore.register(project, {
        id: 'cmp-1',
        name: 'Gate',
        type: 'comp',
        source: 'server',
        visibility: 'unlisted'
      });

      await service.renameOpenProject(project, 'Nope');

      expect(metadataStore.getMetadata(project)!.name).toBe('Gate');
      httpMock.verify();
    });
  });

  describe('custom component persistence (browser)', () => {
    const plugCircuit: SerializedCircuitBody = {
      components: [
        {
          type: 100,
          pos: [0, 0],
          options: { label: 'in', index: 0 }
        },
        {
          type: 101,
          pos: [5, 0],
          options: { label: 'out', index: 0 }
        }
      ],
      wires: []
    };

    function registerBrowserProject(): Project {
      const project = new Project();
      metadataStore.register(project, {
        id: '',
        name: 'Host',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });
      return project;
    }

    // Mirrors the placement session: snapshot the master, place an instance.
    function placeSnapshot(
      project: Project,
      masterTypeId: number
    ): CustomComponent {
      const def = registry.snapshot(masterTypeId);
      const config = provider.getComponent(def.typeId)!;
      const instance = config.create({}) as CustomComponent;
      project.addComponent(instance);
      return instance;
    }

    function customInstanceOf(project: Project): CustomComponent {
      return [...project.components].find(
        (c): c is CustomComponent => c instanceof CustomComponent
      )!;
    }

    it('saves a project placing a custom and reopens it self-contained', async () => {
      const master = registry.createMaster(
        {
          id: 'm1',
          symbol: 'M',
          numInputs: 1,
          numOutputs: 1,
          labels: ['in', 'out'],
          circuit: plugCircuit
        },
        'browser'
      );
      const project = registerBrowserProject();
      placeSnapshot(project, master);
      metadataStore.markDirty(project);

      await service.saveProject(project);
      const id = metadataStore.getMetadata(project)!.id;
      expect(id).toBeTruthy();

      const reopened = await service.loadLocalProject(id);
      const instance = customInstanceOf(reopened);
      expect(instance.numInputs).toBe(1);
      expect(instance.numOutputs).toBe(1);
    });

    it('keeps a placed instance frozen across a save when its master changes', async () => {
      const master = registry.createMaster(
        {
          id: 'm2',
          symbol: 'M',
          numInputs: 1,
          numOutputs: 0,
          labels: ['in'],
          circuit: {
            components: [
              {
                type: 100,
                pos: [0, 0],
                options: { label: 'in', index: 0 }
              }
            ],
            wires: []
          }
        },
        'browser'
      );
      const project = registerBrowserProject();
      placeSnapshot(project, master); // captures shape: 1 input

      registry.updateDefinition(master, {
        numInputs: 2,
        numOutputs: 0,
        labels: ['a', 'b']
      });
      metadataStore.markDirty(project);

      await service.saveProject(project);
      const id = metadataStore.getMetadata(project)!.id;

      const reopened = await service.loadLocalProject(id);
      // The embedded snapshot is frozen at place time.
      expect(customInstanceOf(reopened).numInputs).toBe(1);
    });

    it('saves a component master to the components store and reopens its circuit', async () => {
      const masterTypeId = registry.createMaster(
        { id: 'cm1', name: 'Comp', symbol: 'C', description: 'd' },
        'browser'
      );
      const id = registry.idForTypeId(masterTypeId)!;

      const editor = new Project();
      editor.addComponent(
        Component.deserialize(
          { pos: [0, 0], options: { label: 'in', index: 0 } },
          provider.getComponent(100)!
        )
      );
      editor.addComponent(
        Component.deserialize(
          { pos: [5, 0], options: { label: 'out', index: 0 } },
          provider.getComponent(101)!
        )
      );
      metadataStore.register(editor, {
        id,
        name: 'Comp',
        type: 'comp',
        source: 'browser',
        visibility: 'private'
      });
      metadataStore.markDirty(editor);

      await service.saveProject(editor);

      const record = componentStore.records.get(id)!;
      expect(record.numInputs).toBe(1);
      expect(record.numOutputs).toBe(1);
      expect(record.labels).toEqual(['in', 'out']);
      expect(record.symbol).toBe('C');

      const { project: reopened, masterTypeId: reopenedType } =
        await service.loadComponentForEdit(id);
      expect(reopenedType).toBe(masterTypeId);
      expect([...reopened.components].length).toBe(2);
    });

    it('loadComponentForEdit rejects when no master record exists', async () => {
      await expect(service.loadComponentForEdit('missing')).rejects.toThrow();
    });

    function importedCustomContent(): string {
      return JSON.stringify({
        version: 1,
        name: 'Imported',
        components: [{ type: 1000, pos: [3, 3], options: {} }],
        wires: '',
        definitions: [
          {
            type: 1000,
            source: { id: 'external-id', version: 2 },
            name: 'Ext',
            symbol: 'E',
            description: '',
            numInputs: 1,
            numOutputs: 1,
            labels: ['in', 'out'],
            components: plugCircuit.components,
            wires: ''
          }
        ]
      });
    }

    it('importProjectFromJson keeps a master-less custom embedded, not adopted', async () => {
      const project = await service.importProjectFromJson(
        importedCustomContent()
      );

      const instance = customInstanceOf(project);
      expect(instance.numInputs).toBe(1);
      // No browser master: the custom stays an embedded snapshot instead of
      // silently entering the library.
      expect(componentStore.records.size).toBe(0);
      expect(registry.masterTypeIdForId('external-id')).toBeUndefined();
      expect(registry.resolveMaster(instance.config.type)).toBeUndefined();
    });

    it('importProjectFromJson re-links a custom whose master is already local', async () => {
      const masterTypeId = registry.createMaster(
        {
          id: 'external-id',
          version: 2,
          name: 'Ext',
          symbol: 'E',
          numInputs: 1,
          numOutputs: 1,
          labels: ['in', 'out'],
          circuit: plugCircuit
        },
        'browser'
      );

      const project = await service.importProjectFromJson(
        importedCustomContent()
      );

      const instance = customInstanceOf(project);
      expect(registry.resolveMaster(instance.config.type)?.masterTypeId).toBe(
        masterTypeId
      );
      expect(componentStore.records.size).toBe(0);
    });
  });

  describe('custom component persistence (server)', () => {
    const plugCircuit: SerializedCircuitBody = {
      components: [
        {
          type: 100,
          pos: [0, 0],
          options: { label: 'in', index: 0 }
        },
        {
          type: 101,
          pos: [5, 0],
          options: { label: 'out', index: 0 }
        }
      ],
      wires: []
    };

    function customInstanceOf(project: Project): CustomComponent {
      return [...project.components].find(
        (c): c is CustomComponent => c instanceof CustomComponent
      )!;
    }

    function placeSnapshot(project: Project, masterTypeId: number): void {
      const def = registry.snapshot(masterTypeId);
      const config = provider.getComponent(def.typeId)!;
      project.addComponent(config.create({}));
    }

    it('promoteComponentToServer uploads a local master, flips it to server, and removes the local record', async () => {
      const circuitFile = TestBed.inject(CircuitFileService);
      const content = circuitFile.toJson(new Project(), 'Comp');
      await componentStore.save({
        id: 'local-1',
        version: 1,
        name: 'Comp',
        symbol: 'C',
        description: '',
        numInputs: 0,
        numOutputs: 0,
        labels: [],
        content
      });
      const masterTypeId = registry.createMaster(
        { id: 'local-1', symbol: 'C', name: 'Comp' },
        'browser'
      );

      // The POST follows the store read and temp-project build, so drain the
      // pending microtasks first.
      const tick = () => new Promise((r) => setTimeout(r, 0));

      const promise = promotion.promoteComponentToServer(masterTypeId);

      await tick();
      const post = await expectGzipped(httpMock, COMPONENTS_URL);
      expect(post.request.method).toBe('POST');
      expect((await gzippedBody(post)).document.version).toBe(
        CURRENT_FILE_VERSION
      );
      post.flush(
        componentSummaryResponse({ id: uuid('srv-comp'), version: 5 })
      );

      await promise;

      const def = registry.getDefinition(masterTypeId)!;
      expect(def.source).toBe('server');
      expect(def.id).toBe(uuid('srv-comp'));
      expect(def.version).toBe(5);
      // The old local id still resolves through the persisted alias.
      expect(registry.masterTypeIdForId('local-1')).toBe(masterTypeId);
      expect(idMapStore.records.get('local-1')).toBe(uuid('srv-comp'));
      expect(await componentStore.get('local-1')).toBeUndefined();
    });

    it('promoteComponentToServer rejects a server master (nothing to upload)', async () => {
      const masterTypeId = registry.createMaster(
        { id: 'srv-x', symbol: 'X' },
        'server'
      );
      await expect(
        promotion.promoteComponentToServer(masterTypeId)
      ).rejects.toThrow();
    });

    it('promoteComponentToServer succeeds (no throw) even if the local cleanup fails after the upload', async () => {
      const circuitFile = TestBed.inject(CircuitFileService);
      await componentStore.save({
        id: 'local-1',
        version: 1,
        name: 'Comp',
        symbol: 'C',
        description: '',
        numInputs: 0,
        numOutputs: 0,
        labels: [],
        content: circuitFile.toJson(new Project(), 'Comp')
      });
      const masterTypeId = registry.createMaster(
        { id: 'local-1', symbol: 'C', name: 'Comp' },
        'browser'
      );
      // The upload has committed server-side by the time the local delete
      // fails, so the operation must not surface as a failure.
      vi.spyOn(componentStore, 'delete').mockRejectedValue(new Error('boom'));
      const tick = () => new Promise((r) => setTimeout(r, 0));

      const promise = promotion.promoteComponentToServer(masterTypeId);
      await tick();
      (await expectGzipped(httpMock, COMPONENTS_URL)).flush(
        componentSummaryResponse({ id: uuid('srv-comp'), version: 5 })
      );

      await expect(promise).resolves.toBeUndefined();
      const def = registry.getDefinition(masterTypeId)!;
      expect(def.source).toBe('server');
      // The alias was written before the failed delete, so a reload
      // self-heals: the browser preload skips the orphaned record.
      expect(idMapStore.records.get('local-1')).toBe(uuid('srv-comp'));
    });

    it('promoteComponentToServer re-points an open editor of the master to the new server identity', async () => {
      const circuitFile = TestBed.inject(CircuitFileService);
      await componentStore.save({
        id: 'local-1',
        version: 1,
        name: 'Comp',
        symbol: 'C',
        description: '',
        numInputs: 0,
        numOutputs: 0,
        labels: [],
        content: circuitFile.toJson(new Project(), 'Comp')
      });
      const masterTypeId = registry.createMaster(
        { id: 'local-1', symbol: 'C', name: 'Comp' },
        'browser'
      );
      // The master's editor tab is open, registered under its old id.
      const editor = new Project();
      metadataStore.register(editor, {
        id: 'local-1',
        name: 'Comp',
        type: 'comp',
        source: 'browser',
        visibility: 'private'
      });
      const tick = () => new Promise((r) => setTimeout(r, 0));

      const promise = promotion.promoteComponentToServer(masterTypeId);
      await tick();
      (await expectGzipped(httpMock, COMPONENTS_URL)).flush(
        componentSummaryResponse({ id: uuid('srv-comp'), version: 5 })
      );
      await promise;

      // The editor points at the cloud record, so a later save routes to the
      // server instead of re-creating the deleted browser record.
      const meta = metadataStore.getMetadata(editor)!;
      expect(meta.source).toBe('server');
      expect(meta.id).toBe(uuid('srv-comp'));
      expect(meta.version).toBe(5);
      editor.destroy();
    });

    it('preloadBrowserMasters skips a record whose id was promoted to the cloud', async () => {
      const circuitFile = TestBed.inject(CircuitFileService);
      // The cloud master and the promotion alias, as hydrated at startup.
      const serverType = registry.createMaster(
        { id: uuid('srv-1'), symbol: 'C', name: 'Comp' },
        'server'
      );
      registry.registerIdAlias('local-1', uuid('srv-1'));
      await componentStore.save({
        id: 'local-1',
        version: 1,
        name: 'Comp',
        symbol: 'C',
        description: '',
        numInputs: 0,
        numOutputs: 0,
        labels: [],
        content: circuitFile.toJson(new Project(), 'Comp')
      });

      await library.preloadBrowserMasters();

      // The old id still resolves through the alias to the single server
      // master, rather than registering a browser duplicate.
      expect(registry.masterTypeIdForId('local-1')).toBe(serverType);
      expect(registry.getDefinition(serverType)?.source).toBe('server');
    });

    it('localDependencies returns [] for a master with no embedded customs', async () => {
      const circuitFile = TestBed.inject(CircuitFileService);
      await componentStore.save({
        id: 'local-2',
        version: 1,
        name: 'Plain',
        symbol: 'P',
        description: '',
        numInputs: 0,
        numOutputs: 0,
        labels: [],
        content: circuitFile.toJson(new Project(), 'Plain')
      });
      const masterTypeId = registry.createMaster(
        { id: 'local-2', symbol: 'P' },
        'browser'
      );
      expect(await promotion.localDependencies(masterTypeId)).toEqual([]);
    });

    it('localDependencies lists the local customs a master embeds, with resolvable master type ids', async () => {
      const circuitFile = TestBed.inject(CircuitFileService);
      // Local dependency master B, embedded by master A.
      const bType = registry.createMaster(
        { id: 'dep-b', symbol: 'B', name: 'Dep B' },
        'browser'
      );
      const aProject = new Project();
      placeSnapshot(aProject, bType);
      const contentA = circuitFile.toJson(aProject, 'A');
      aProject.destroy();

      await componentStore.save({
        id: 'local-a',
        version: 1,
        name: 'A',
        symbol: 'A',
        description: '',
        numInputs: 0,
        numOutputs: 0,
        labels: [],
        content: contentA
      });
      const aType = registry.createMaster(
        { id: 'local-a', symbol: 'A', name: 'A' },
        'browser'
      );

      expect(await promotion.localDependencies(aType)).toEqual([
        { name: 'Dep B', masterTypeId: bType }
      ]);
    });

    it('localDependencies omits a dependency already promoted to the cloud', async () => {
      const circuitFile = TestBed.inject(CircuitFileService);
      const bType = registry.createMaster(
        { id: 'dep-b', symbol: 'B', name: 'Dep B' },
        'browser'
      );
      const aProject = new Project();
      placeSnapshot(aProject, bType);
      const contentA = circuitFile.toJson(aProject, 'A');
      aProject.destroy();

      await componentStore.save({
        id: 'local-a',
        version: 1,
        name: 'A',
        symbol: 'A',
        description: '',
        numInputs: 0,
        numOutputs: 0,
        labels: [],
        content: contentA
      });
      const aType = registry.createMaster(
        { id: 'local-a', symbol: 'A', name: 'A' },
        'browser'
      );

      // Promoting B records an alias, so the stored snapshot's old id now
      // resolves to a server master.
      registry.promoteMaster(bType, 'srv-b', 2);

      expect(await promotion.localDependencies(aType)).toEqual([]);
    });

    it('localDependenciesOfProject walks a live project, children before parents', () => {
      const cType = registry.createMaster(
        { id: 'dep-c', symbol: 'C', name: 'Dep C' },
        'browser'
      );
      // B's circuit references C's type id directly: the walk resolves any
      // custom type through its provenance id, master or snapshot alike.
      const bType = registry.createMaster(
        {
          id: 'dep-b',
          symbol: 'B',
          name: 'Dep B',
          circuit: {
            components: [{ type: cType, pos: [0, 0], options: {} }],
            wires: []
          }
        },
        'browser'
      );

      const project = new Project();
      placeSnapshot(project, bType);
      const deps = promotion.localDependenciesOfProject(project);
      project.destroy();

      // Upload order: children before parents.
      expect(deps.map((d) => d.name)).toEqual(['Dep C', 'Dep B']);
      expect(deps.map((d) => d.masterTypeId)).toEqual([cType, bType]);
    });

    it('localDependenciesOfProject orders a diamond children-before-parents', () => {
      // A places B and C, both of which place D. Every dependency must precede
      // each one that embeds it; reversing collect order would put the shared D
      // after one of its parents.
      const ref = (type: number) => ({
        type,
        pos: [0, 0] as [number, number],
        options: {}
      });
      const dType = registry.createMaster({ id: 'd', name: 'D' }, 'browser');
      const bType = registry.createMaster(
        {
          id: 'b',
          name: 'B',
          circuit: { components: [ref(dType)], wires: [] }
        },
        'browser'
      );
      const cType = registry.createMaster(
        {
          id: 'c',
          name: 'C',
          circuit: { components: [ref(dType)], wires: [] }
        },
        'browser'
      );
      const aType = registry.createMaster(
        {
          id: 'a',
          name: 'A',
          circuit: { components: [ref(bType), ref(cType)], wires: [] }
        },
        'browser'
      );

      const project = new Project();
      placeSnapshot(project, aType);
      const order = promotion
        .localDependenciesOfProject(project)
        .map((d) => d.name);
      project.destroy();

      const idx = (n: string) => order.indexOf(n);
      expect(idx('D')).toBeLessThan(idx('B'));
      expect(idx('D')).toBeLessThan(idx('C'));
      expect(idx('B')).toBeLessThan(idx('A'));
      expect(idx('C')).toBeLessThan(idx('A'));
    });

    // Ingests one orphan snapshot — no master resolves for its id.
    function ingestOrphan(
      source:
        | { id: string; version: number; origin?: 'server' | 'browser' }
        | undefined
    ): number {
      const remap = registry.ingestSnapshots([
        {
          type: CUSTOM_TYPE_ID_BASE,
          source,
          name: 'Lost',
          symbol: 'L',
          description: '',
          numInputs: 0,
          numOutputs: 0,
          labels: [],
          components: [],
          wires: []
        }
      ]);
      return remap.get(CUSTOM_TYPE_ID_BASE)!;
    }

    it('restoreOrphanToLibrary reuses the id and re-links instances', async () => {
      const snapType = ingestOrphan({
        id: 'lost-local',
        version: 2,
        origin: 'browser'
      });
      expect(registry.resolveMaster(snapType)).toBeUndefined();

      const masterId = await library.restoreOrphanToLibrary(snapType);

      expect(masterId).toBe('lost-local');
      const resolved = registry.resolveMaster(snapType);
      expect(resolved?.master.source).toBe('browser');
      expect(resolved?.master.version).toBe(2); // frozen version adopted
      expect(await componentStore.get('lost-local')).toBeDefined();
    });

    it('restoreOrphanToLibrary mints a fresh id for an anonymous snapshot', async () => {
      const snapType = ingestOrphan(undefined);
      expect(registry.resolveMaster(snapType)).toBeUndefined();

      const masterId = await library.restoreOrphanToLibrary(snapType);

      expect(masterId).toBeTruthy();
      expect(registry.resolveMaster(snapType)?.master.id).toBe(masterId);
    });

    it('restoreOrphanToLibrary returns null for a non-orphan', async () => {
      const master = registry.createMaster(
        { id: 'has-master', symbol: 'M' },
        'browser'
      );
      const snapType = registry.snapshot(master).typeId;
      expect(await library.restoreOrphanToLibrary(snapType)).toBeNull();
    });

    it('preloadServerMasters registers cloud masters from the list alone (no per-component fetch)', async () => {
      const tick = () => new Promise((r) => setTimeout(r, 0));
      const promise = library.preloadServerMasters();

      await tick();
      const list = httpMock.expectOne(COMPONENTS_PAGE_URL);
      expect(list.request.method).toBe('GET');
      list.flush({
        entries: [
          {
            ...componentSummaryResponse({
              id: uuid('srv-1'),
              name: 'Cloud Comp',
              version: 2
            }),
            ...OWNER_TEXT_FIELDS,
            hidden: null,
            symbol: 'CL',
            numInputs: 1,
            numOutputs: 1,
            labels: ['a', 'q']
          }
        ],
        page: 0,
        pageSize: 100,
        total: 1
      });

      await promise;

      const typeId = registry.masterTypeIdForId(uuid('srv-1'));
      expect(typeId).toBeDefined();
      const def = registry.getDefinition(typeId!)!;
      expect(def.source).toBe('server');
      expect(def.name).toBe('Cloud Comp');
      expect(def.numInputs).toBe(1);
      expect(def.version).toBe(2);
      // The circuit is fetched lazily on first placement or update.
      expect(def.circuit).toBeUndefined();
      // afterEach verify() asserts no per-component GET was issued.
    });

    it('ensureServerMasterCircuit fetches and sets the circuit on demand', async () => {
      const tick = () => new Promise((r) => setTimeout(r, 0));
      const masterTypeId = registry.createMaster(
        { id: uuid('srv-2'), symbol: 'C', name: 'C' },
        'server'
      );
      expect(registry.getDefinition(masterTypeId)?.circuit).toBeUndefined();

      const promise = library.ensureServerMasterCircuit(masterTypeId);
      await tick();
      const open = httpMock.expectOne(COMPONENT_URL(uuid('srv-2')));
      expect(open.request.method).toBe('GET');
      open.flush(componentDetailResponse({ id: uuid('srv-2'), name: 'C' }));
      await promise;

      expect(registry.getDefinition(masterTypeId)?.circuit).toBeDefined();
    });

    it('ensureServerMasterCircuit is a no-op for a browser master (no fetch)', async () => {
      const masterTypeId = registry.createMaster(
        { id: 'local-x', symbol: 'X' },
        'browser'
      );
      await library.ensureServerMasterCircuit(masterTypeId);
      // afterEach verify() asserts no HTTP request was made.
    });

    it('fetches a server master circuit once, shared by placement and edit-open', async () => {
      const tick = () => new Promise((r) => setTimeout(r, 0));
      const masterTypeId = registry.createMaster(
        { id: uuid('srv-cache'), symbol: 'C', name: 'C' },
        'server'
      );

      const ensure = library.ensureServerMasterCircuit(masterTypeId);
      await tick();
      httpMock
        .expectOne(COMPONENT_URL(uuid('srv-cache')))
        .flush(componentDetailResponse({ id: uuid('srv-cache'), version: 3 }));
      await ensure;

      // The edit-open is served from the cache — no second GET — and adopts
      // the cached version, so its save keeps a valid concurrency check.
      const { project, masterTypeId: editType } =
        await service.loadServerComponentForEdit(uuid('srv-cache'));
      expect(editType).toBe(masterTypeId);
      expect(metadataStore.getMetadata(project)!.version).toBe(3);
    });

    it('invalidates the cached circuit on save so a reopen re-fetches', async () => {
      const tick = () => new Promise((r) => setTimeout(r, 0));
      const masterTypeId = registry.createMaster(
        { id: uuid('srv-inv'), symbol: 'C', name: 'C' },
        'server'
      );

      const ensure = library.ensureServerMasterCircuit(masterTypeId);
      await tick();
      httpMock
        .expectOne(COMPONENT_URL(uuid('srv-inv')))
        .flush(componentDetailResponse({ id: uuid('srv-inv'), version: 1 }));
      await ensure;

      const { project } = await service.loadServerComponentForEdit(
        uuid('srv-inv')
      );
      metadataStore.markDirty(project);

      const save = service.saveProject(project);
      const put = await expectGzipped(httpMock, COMPONENT_URL(uuid('srv-inv')));
      expect(put.request.method).toBe('PUT');
      put.flush(componentSummaryResponse({ id: uuid('srv-inv'), version: 2 }));
      await save;

      // The save dropped the cache entry, so the next edit-open re-fetches.
      const reopen = service.loadServerComponentForEdit(uuid('srv-inv'));
      await tick();
      const get = httpMock.expectOne(COMPONENT_URL(uuid('srv-inv')));
      expect(get.request.method).toBe('GET');
      get.flush(componentDetailResponse({ id: uuid('srv-inv'), version: 2 }));
      const { project: reopened } = await reopen;
      expect(metadataStore.getMetadata(reopened)!.version).toBe(2);
    });

    describe('after a details edit', () => {
      const id = uuid('srv-details');
      const tick = () => new Promise((r) => setTimeout(r, 0));
      let masterTypeId: number;

      beforeEach(async () => {
        masterTypeId = registry.createMaster(
          { id, version: 3, symbol: 'C', name: 'C' },
          'server'
        );
        const ensure = library.ensureServerMasterCircuit(masterTypeId);
        await tick();
        httpMock
          .expectOne(COMPONENT_URL(id))
          .flush(componentDetailResponse({ id, version: 3 }));
        await ensure;
      });

      async function editDetails(answeredVersion: number): Promise<void> {
        const edit = TestBed.inject(
          CustomComponentService
        ).updateComponentDetails(masterTypeId, {
          name: 'Renamed',
          symbol: 'R',
          description: ''
        });
        await tick();
        const patch = httpMock.expectOne(COMPONENT_URL(id));
        expect(patch.request.method).toBe('PATCH');
        patch.flush(componentSummaryResponse({ id, version: answeredVersion }));
        await edit;
      }

      async function savedVersion(editor: Project): Promise<number> {
        metadataStore.markDirty(editor);
        const save = service.saveProject(editor);
        const put = await expectGzipped(httpMock, COMPONENT_URL(id));
        const { version } = await gzippedBody(put);
        put.flush(componentSummaryResponse({ id, version: version + 1 }));
        await save;
        return version;
      }

      it('an open editor saves against the version the edit produced', async () => {
        const { project } = await service.loadServerComponentForEdit(id);

        await editDetails(4);

        expect(await savedVersion(project)).toBe(4);
      });

      it('an editor opened later saves against the version the edit produced', async () => {
        await editDetails(4);

        const open = service.loadServerComponentForEdit(id);
        await tick();
        httpMock
          .expectOne(COMPONENT_URL(id))
          .flush(componentDetailResponse({ id, version: 4 }));

        expect(await savedVersion((await open).project)).toBe(4);
      });

      it('an open editor keeps its version when somebody else saved in between', async () => {
        const { project } = await service.loadServerComponentForEdit(id);

        await editDetails(5);

        expect(await savedVersion(project)).toBe(3);
      });
    });

    it('preloadServerMasters is a silent no-op when signed out (list 401s)', async () => {
      const tick = () => new Promise((r) => setTimeout(r, 0));
      const promise = library.preloadServerMasters();

      await tick();
      const list = httpMock.expectOne(COMPONENTS_PAGE_URL);
      list.flush(apiError('unauthorized', 'Not signed in'), {
        status: 401,
        statusText: 'Unauthorized'
      });

      await expect(promise).resolves.toBeUndefined();
    });

    it('createServerComponent POSTs once and registers a server master', async () => {
      const promise = service.createServerComponent({
        name: 'Comp',
        symbol: 'C',
        description: 'd'
      });

      // A new component starts on an empty board, so the create carries no
      // document.
      const post = await expectGzipped(httpMock, COMPONENTS_URL);
      expect(post.request.method).toBe('POST');
      expect(await gzippedBody(post)).toEqual({
        name: 'Comp',
        symbol: 'C',
        description: 'd',
        // Absent is a state of its own: the API's own default for a create is
        // `unlisted`, so a caller with no opinion sends none.
        visibility: undefined
      });
      post.flush(
        componentSummaryResponse({ id: uuid('srv-comp'), version: 1 })
      );

      const { project, masterTypeId } = await promise;
      const meta = metadataStore.getMetadata(project)!;
      expect(meta.type).toBe('comp');
      expect(meta.source).toBe('server');
      expect(meta.version).toBe(1);
      expect(registry.masterTypeIdForId(uuid('srv-comp'))).toBe(masterTypeId);
    });

    it('loadServerComponent revives the embedded snapshot — ports come from it (Inv. A)', async () => {
      // Every custom it places travels with it as a frozen definition, so
      // opening the document needs no second fetch.
      const dependency: SnapshotDefinition = {
        type: CUSTOM_TYPE_ID_BASE,
        source: { id: 'dep-master', version: 6, origin: 'server' },
        name: 'Dep',
        symbol: 'D',
        description: '',
        numInputs: 1,
        numOutputs: 1,
        labels: ['in', 'out'],
        components: plugCircuit.components,
        wires: []
      };
      const promise = service.loadServerComponent(uuid('host-comp'));

      const get = httpMock.expectOne(COMPONENT_URL(uuid('host-comp')));
      expect(get.request.method).toBe('GET');
      get.flush(
        componentDetailResponse({
          id: uuid('host-comp'),
          name: 'Host',
          version: 4,
          body: {
            components: [
              { type: CUSTOM_TYPE_ID_BASE, pos: [3, 3], options: {} }
            ],
            wires: []
          },
          definitions: [dependency]
        })
      );

      const { project, masterTypeId } = await promise;
      const instance = customInstanceOf(project);
      expect(instance.numInputs).toBe(1);
      expect(instance.numOutputs).toBe(1);
      expect(metadataStore.getMetadata(project)!.source).toBe('server');
      expect(metadataStore.getMetadata(project)!.version).toBe(4);
      expect(registry.masterTypeIdForId(uuid('host-comp'))).toBe(masterTypeId);
    });

    it('a server project save embeds a self-contained definition of every custom it places', async () => {
      const master = registry.createMaster(
        {
          id: 'pm1',
          version: 3,
          symbol: 'M',
          numInputs: 1,
          numOutputs: 1,
          labels: ['in', 'out'],
          circuit: plugCircuit
        },
        'server'
      );
      const project = new Project();
      metadataStore.register(project, {
        id: uuid('proj-1'),
        name: 'P',
        type: 'project',
        source: 'server',
        version: 1,
        visibility: 'unlisted'
      });
      placeSnapshot(project, master);
      metadataStore.markDirty(project);

      const promise = service.saveProject(project);
      const put = await expectGzipped(httpMock, PROJECT_URL(uuid('proj-1')));
      expect(put.request.method).toBe('PUT');
      const definition = (await gzippedBody(put)).document.definitions[0];
      // Provenance, so the server can derive the dependency edge and a reader
      // can tell whether the master has moved on.
      expect(definition.source).toEqual({
        id: 'pm1',
        version: 3,
        origin: 'server'
      });
      expect(definition.numInputs).toBe(1);
      expect(definition.labels).toEqual(['in', 'out']);
      expect(definition.components.length).toBeGreaterThan(0);
      put.flush(projectSummaryResponse({ id: uuid('proj-1'), version: 2 }));

      await promise;
      expect(metadataStore.isDirty(project)).toBe(false);
    });

    it('a server component save sends only the document and adopts the returned version', async () => {
      const masterType = registry.createMaster(
        { id: uuid('ec1'), version: 2, symbol: 'E' },
        'server'
      );
      const editor = new Project();
      metadataStore.register(editor, {
        id: uuid('ec1'),
        name: 'E',
        type: 'comp',
        source: 'server',
        version: 2,
        visibility: 'unlisted'
      });
      editor.addComponent(
        Component.deserialize(
          { pos: [0, 0], options: { label: 'in', index: 0 } },
          provider.getComponent(100)!
        )
      );
      metadataStore.markDirty(editor);

      const promise = service.saveProject(editor);
      const put = await expectGzipped(httpMock, COMPONENT_URL(uuid('ec1')));
      const sent = await gzippedBody(put);
      expect(put.request.method).toBe('PUT');
      // No port surface in the body: the plugs in the circuit are what a
      // component's ports *are*, so a client declaring them could only
      // disagree with the document it sent.
      expect(Object.keys(sent).sort()).toEqual(['document', 'version']);
      expect(sent.version).toBe(2);
      put.flush(componentSummaryResponse({ id: uuid('ec1'), version: 7 }));

      await promise;
      expect(registry.getDefinition(masterType)!.version).toBe(7);
      expect(metadataStore.isDirty(editor)).toBe(false);
    });
  });
  describe('previews', () => {
    /** Each render the gateway asked for, and whether its project was alive. */
    let renders: {
      project: Project;
      destroyed: boolean;
      encoding: PreviewEncoding | undefined;
    }[];
    let webpLossless: boolean;

    const ONE_GATE: SerializedCircuitBody = {
      components: [
        { type: BuiltInComponentType.NOT, pos: [0, 0], options: {} }
      ],
      wires: []
    };
    const STORED_PREVIEW = {
      light: [
        { url: '/files/l.webp', width: 256, height: 256, format: 'webp' }
      ],
      dark: [{ url: '/files/d.webp', width: 256, height: 256, format: 'webp' }]
    };

    /** Lets the idle wait and the publish chain run out. */
    const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

    const expectPreviewUpload = (kind: 'projects' | 'components', id: string) =>
      vi.waitFor(() => {
        const req = httpMock.expectOne(PREVIEW_URL(kind, id));
        expect(req.request.method).toBe('POST');
        const body = req.request.body as FormData;
        expect(body.has('light') && body.has('dark')).toBe(true);
        return req;
      });

    async function openServerProject(detail: object): Promise<Project> {
      const promise = service.loadProjectAsMain(uuid('test-uuid'));
      httpMock.expectOne(PROJECT_URL(uuid('test-uuid'))).flush(detail);
      await promise;
      return projectService.mainProject()!;
    }

    async function saveServerProject(project: Project): Promise<void> {
      metadataStore.markDirty(project);
      const promise = service.saveProject(project);
      const put = await expectGzipped(httpMock, PROJECT_URL(uuid('test-uuid')));
      put.flush(projectSummaryResponse({ version: 2 }));
      await promise;
    }

    beforeEach(() => {
      renders = [];
      const snapshot = TestBed.inject(BoardSnapshotService);
      vi.spyOn(snapshot, 'whenAvailable').mockResolvedValue();
      vi.spyOn(snapshot, 'generatePreviews').mockImplementation(
        async (project, _size, encoding) => {
          renders.push({ project, destroyed: project.destroyed, encoding });
          const type =
            encoding === 'lossless-webp' ? 'image/webp' : 'image/png';
          return {
            dark: new Blob(['dark'], { type }),
            light: new Blob(['light'], { type })
          };
        }
      );
      webpLossless = false;
      vi.spyOn(
        TestBed.inject(WebpSupportService),
        'lossless',
        'get'
      ).mockImplementation(() => webpLossless);
    });

    it.each([
      { lossless: true, encoding: 'lossless-webp', file: 'preview-light.webp' },
      { lossless: false, encoding: 'png', file: 'preview-light.png' }
    ])(
      'uploads a $encoding preview where lossless WebP support is $lossless',
      async ({ lossless, encoding, file }) => {
        webpLossless = lossless;
        await openServerProject(projectDetailResponse({ body: ONE_GATE }));

        const upload = await expectPreviewUpload('projects', uuid('test-uuid'));
        expect(renders.map((r) => r.encoding)).toEqual([encoding]);
        expect(
          ((upload.request.body as FormData).get('light') as File).name
        ).toBe(file);
        upload.flush(projectSummaryResponse());
      }
    );

    it('uploads a server component´s preview when it is saved', async () => {
      registry.createMaster(
        { id: uuid('ec1'), version: 2, symbol: 'E' },
        'server'
      );
      const editor = new Project();
      metadataStore.register(editor, {
        id: uuid('ec1'),
        name: 'E',
        type: 'comp',
        source: 'server',
        version: 2,
        visibility: 'unlisted'
      });
      editor.addComponent(makeNot());
      metadataStore.markDirty(editor);

      const promise = service.saveProject(editor);
      (await expectGzipped(httpMock, COMPONENT_URL(uuid('ec1')))).flush(
        componentSummaryResponse({ id: uuid('ec1'), version: 3 })
      );
      await promise;

      (await expectPreviewUpload('components', uuid('ec1'))).flush(
        componentSummaryResponse({ id: uuid('ec1'), version: 3 })
      );
      expect(renders.map((r) => r.project)).toEqual([editor]);
    });

    it('renders an uploaded local project before its throwaway copy is torn down', async () => {
      const stored = new Project();
      stored.addComponent(makeNot());
      metadataStore.register(stored, {
        id: 'stored-1',
        name: 'Archived',
        type: 'project',
        source: 'browser',
        visibility: 'private'
      });
      metadataStore.markDirty(stored);
      await service.saveProject(stored);
      service.createAndSetEmptyProject();

      const promise = promotion.uploadStoredProjectToServer(
        'stored-1',
        'public'
      );
      await Promise.resolve();
      (await expectGzipped(httpMock, PROJECTS_LIST_URL)).flush(
        projectSummaryResponse({ id: uuid('srv-uuid') })
      );
      await promise;

      // The upload returned and the copy is gone, but its picture was taken
      // while it still existed.
      expect(renders).toHaveLength(1);
      expect(renders[0].destroyed).toBe(false);
      expect(renders[0].project.destroyed).toBe(true);
      (await expectPreviewUpload('projects', uuid('srv-uuid'))).flush(
        projectSummaryResponse({ id: uuid('srv-uuid') })
      );
    });

    it('draws the preview of an opened project the server holds none for', async () => {
      const project = await openServerProject(
        projectDetailResponse({ body: ONE_GATE })
      );

      (await expectPreviewUpload('projects', uuid('test-uuid'))).flush(
        projectSummaryResponse()
      );
      expect(renders.map((r) => r.project)).toEqual([project]);
    });

    it('leaves an opened project´s stored preview alone', async () => {
      await openServerProject({
        ...projectDetailResponse({ body: ONE_GATE }),
        preview: STORED_PREVIEW
      });

      await settle();
      expect(
        httpMock.match(PREVIEW_URL('projects', uuid('test-uuid')))
      ).toEqual([]);
      expect(renders).toEqual([]);
    });

    it('clears the preview of a circuit saved empty, rather than uploading a blank render', async () => {
      const project = await openServerProject({
        ...projectDetailResponse(),
        preview: STORED_PREVIEW
      });

      await saveServerProject(project);

      const cleared = await vi.waitFor(() =>
        httpMock.expectOne(PREVIEW_URL('projects', uuid('test-uuid')))
      );
      expect(cleared.request.method).toBe('DELETE');
      cleared.flush(projectSummaryResponse());
      expect(renders).toEqual([]);
    });

    it('sends nothing for an empty circuit that never had a preview', async () => {
      const project = await openServerProject(projectDetailResponse());

      await saveServerProject(project);

      await settle();
      expect(
        httpMock.match(PREVIEW_URL('projects', uuid('test-uuid')))
      ).toEqual([]);
    });

    it('writes one document´s previews one at a time, so the last render lands last', async () => {
      const project = await openServerProject({
        ...projectDetailResponse({ body: ONE_GATE }),
        preview: STORED_PREVIEW
      });

      await saveServerProject(project);
      const first = await expectPreviewUpload('projects', uuid('test-uuid'));

      await saveServerProject(project);
      await settle();
      // The second render waits for the first upload to answer.
      expect(renders).toHaveLength(1);
      expect(
        httpMock.match(PREVIEW_URL('projects', uuid('test-uuid')))
      ).toEqual([]);

      first.flush(projectSummaryResponse());
      (await expectPreviewUpload('projects', uuid('test-uuid'))).flush(
        projectSummaryResponse()
      );
      expect(renders).toHaveLength(2);
    });
  });
});
