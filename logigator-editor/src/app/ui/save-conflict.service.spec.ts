import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Location } from '@angular/common';
import { HttpTestingController } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NEVER, of } from 'rxjs';
import { assembleCircuitFile } from '@logigator/core';
import type { UserResponse } from '@logigator/contract';
import { DialogService } from '@logigator/ui';
import { environment } from '../../environments/environment';
import { configureTestBed } from '../../testing/configure-test-bed';
import { makeInput } from '../../testing/factories';
import { makeUser } from '../../testing/user-fixtures';
import { expectGzipped, gzippedBody } from '../../testing/vitest-helpers';
import { AddComponentsAction } from '../actions/actions/add-components.action';
import { CustomComponentRegistry } from '../components/custom/custom-component-registry.service';
import { CustomComponentService } from '../custom-component/custom-component.service';
import { ToastService } from '../logging/toast.service';
import { ProjectMetadataStore } from '../persistence/project-metadata.store';
import { Project } from '../project/project';
import { ProjectService } from '../project/project.service';
import { UserService } from '../user/user.service';
import { SaveConflictChoice } from './dialogs/save-conflict-dialog/save-conflict-dialog.component';
import { SaveConflictService } from './save-conflict.service';
import { SaveCoordinatorService } from './save-coordinator.service';

const ID = '11111111-1111-4111-8111-111111111111';
const COPY_ID = '22222222-2222-4222-8222-222222222222';
const LINK = '33333333-3333-4333-8333-333333333333';
const PROJECTS = `${environment.apiUrl}/api/projects`;
const COMPONENTS = `${environment.apiUrl}/api/components`;

function summary(o: { id?: string; name?: string; version: number }) {
  return {
    id: o.id ?? ID,
    name: o.name ?? 'Board',
    description: '',
    visibility: 'private',
    link: LINK,
    version: o.version,
    componentCount: 0,
    wireCount: 0,
    preview: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    lastEditedAt: '2026-01-01T00:00:00.000Z',
    // Component fields; a project's schema passes them through.
    symbol: 'B',
    numInputs: 0,
    numOutputs: 0,
    labels: []
  };
}

function detail(o: { name?: string; version: number }) {
  return {
    ...summary(o),
    nameLanguage: null,
    descriptionLanguage: null,
    texts: [],
    document: assembleCircuitFile({ components: [], wires: [] }, [], 'Board')
      .file,
    dependencies: [],
    attribution: []
  };
}

describe('SaveConflictService', () => {
  let service: SaveConflictService;
  let http: HttpTestingController;
  let metadataStore: ProjectMetadataStore;
  let projectService: ProjectService;
  let registry: CustomComponentRegistry;
  let dialogOpen: ReturnType<typeof vi.fn>;
  let locationGo: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    dialogOpen = vi.fn();
    locationGo = vi.fn();
    configureTestBed([
      {
        provide: UserService,
        useValue: {
          user: signal<UserResponse | null>(makeUser('user-1')),
          offline: () => false,
          sessionExpired: vi.fn()
        }
      },
      {
        provide: Location,
        useValue: {
          path: () => '/',
          isCurrentPathEqualTo: () => true,
          go: locationGo,
          subscribe: () => ({ unsubscribe: () => undefined })
        }
      },
      { provide: DialogService, useValue: { open: dialogOpen } }
    ]);
    service = TestBed.inject(SaveConflictService);
    http = TestBed.inject(HttpTestingController);
    metadataStore = TestBed.inject(ProjectMetadataStore);
    projectService = TestBed.inject(ProjectService);
    registry = TestBed.inject(CustomComponentRegistry);
  });

  afterEach(() => {
    http.verify();
  });

  /** Answers the dialogs in the order they open. */
  function choose(...choices: (SaveConflictChoice | undefined)[]): void {
    for (const choice of choices) {
      dialogOpen.mockReturnValueOnce({ onClose: of(choice) });
    }
  }

  function edit(project: Project): void {
    project.actionManager.push(new AddComponentsAction([makeInput(0)]));
  }

  function dirtyProject(name = 'Board'): Project {
    const project = new Project();
    metadataStore.register(project, {
      id: ID,
      name,
      type: 'project',
      source: 'server',
      version: 2,
      visibility: 'public'
    });
    projectService.setMainProject(project);
    edit(project);
    return project;
  }

  /** A dirty tab over a master the editor read at version 2. */
  async function dirtyComponentTab(): Promise<Project> {
    projectService.setMainProject(new Project());
    registry.createMaster(
      { id: ID, version: 2, name: 'Board', symbol: 'B' },
      'server'
    );
    const open = TestBed.inject(CustomComponentService).openComponentForEdit(
      ID
    );
    (await vi.waitFor(() => http.expectOne(`${COMPONENTS}/${ID}`))).flush(
      detail({ version: 2 })
    );
    await open;
    const tab = projectService.openComponents()[0];
    edit(tab);
    // The binding writes the edit into the master a macrotask later.
    await vi.waitFor(() => expect(masterOf(ID).numInputs).toBe(1));
    return tab;
  }

  function masterOf(id: string) {
    return registry.getDefinition(registry.masterTypeIdForId(id)!)!;
  }

  async function refuse(url: string): Promise<number> {
    const put = await expectGzipped(http, url);
    expect(put.request.method).toBe('PUT');
    const { version } = await gzippedBody(put);
    put.flush(
      { code: 'version_conflict', message: 'Somebody else saved first' },
      { status: 409, statusText: 'Conflict' }
    );
    return version;
  }

  it('leaves the board unsaved at its version when the dialog is dismissed', async () => {
    choose(undefined);
    const project = dirtyProject();

    const saved = service.save(project);
    await refuse(`${PROJECTS}/${ID}`);

    expect(await saved).toBe(false);
    expect(metadataStore.isDirty(project)).toBe(true);
    expect(metadataStore.getMetadata(project)!.version).toBe(2);
  });

  it('asks once when several saves meet the same conflict', async () => {
    dialogOpen.mockReturnValue({ onClose: NEVER });
    const project = dirtyProject();

    void service.save(project);
    void service.save(project);
    await refuse(`${PROJECTS}/${ID}`);
    await vi.waitFor(() => expect(dialogOpen).toHaveBeenCalled());

    void service.save(project);
    await refuse(`${PROJECTS}/${ID}`);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(dialogOpen).toHaveBeenCalledOnce();
  });

  it('overwrites on top of the version the server holds now', async () => {
    choose('overwrite');
    const project = dirtyProject();

    const saved = service.save(project);
    expect(await refuse(`${PROJECTS}/${ID}`)).toBe(2);
    (await vi.waitFor(() => http.expectOne(`${PROJECTS}/${ID}`))).flush(
      detail({ version: 7 })
    );
    const put = await expectGzipped(http, `${PROJECTS}/${ID}`);
    expect((await gzippedBody(put)).version).toBe(7);
    put.flush(summary({ version: 8 }));

    expect(await saved).toBe(true);
    expect(metadataStore.getMetadata(project)!.version).toBe(8);
    expect(metadataStore.isDirty(project)).toBe(false);
  });

  it('asks again when an overwrite meets another change, and keeps the version it read', async () => {
    choose('overwrite', undefined);
    const project = dirtyProject();

    const saved = service.save(project);
    await refuse(`${PROJECTS}/${ID}`);
    (await vi.waitFor(() => http.expectOne(`${PROJECTS}/${ID}`))).flush(
      detail({ version: 7 })
    );
    await refuse(`${PROJECTS}/${ID}`);

    expect(await saved).toBe(false);
    expect(dialogOpen).toHaveBeenCalledTimes(2);
    // Adopting 7 here would let the next plain save overwrite unasked.
    expect(metadataStore.getMetadata(project)!.version).toBe(2);
  });

  it('continues a project as a private copy, with its history', async () => {
    choose('copy');
    const project = dirtyProject('A name of 20 letters');

    const saved = service.save(project);
    await refuse(`${PROJECTS}/${ID}`);
    const post = await expectGzipped(http, PROJECTS);
    const sent = await gzippedBody(post);
    expect(sent.visibility).toBe('private');
    expect(sent.name.length).toBeLessThanOrEqual(20);
    post.flush(summary({ id: COPY_ID, name: sent.name, version: 1 }));

    expect(await saved).toBe(true);
    expect(metadataStore.getMetadata(project)).toMatchObject({
      id: COPY_ID,
      name: sent.name,
      version: 1,
      visibility: 'private'
    });
    expect(metadataStore.isDirty(project)).toBe(false);
    expect(locationGo).toHaveBeenCalledWith(`/project/${COPY_ID}`);
    project.actionManager.undo();
    expect([...project.components]).toHaveLength(0);
  });

  it('keeps the document and its edits when the storage is too full for a copy', async () => {
    choose('copy');
    const project = dirtyProject();
    const toast = vi.spyOn(TestBed.inject(ToastService), 'error');

    const saved = service.save(project);
    await refuse(`${PROJECTS}/${ID}`);
    (await expectGzipped(http, PROJECTS)).flush(
      { code: 'storage_full', message: 'full' },
      { status: 403, statusText: 'Forbidden' }
    );

    expect(await saved).toBe(false);
    expect(toast).toHaveBeenCalledOnce();
    expect(metadataStore.getMetadata(project)).toMatchObject({
      id: ID,
      version: 2
    });
    expect(metadataStore.isDirty(project)).toBe(true);
  });

  it('continues a component as a new master and leaves the original as the server has it', async () => {
    choose('copy');
    const tab = await dirtyComponentTab();

    const saved = service.save(tab);
    await refuse(`${COMPONENTS}/${ID}`);
    const post = await expectGzipped(http, COMPONENTS);
    expect((await gzippedBody(post)).symbol).toBe('B');
    post.flush(summary({ id: COPY_ID, version: 1 }));
    (await vi.waitFor(() => http.expectOne(`${COMPONENTS}/${ID}`))).flush(
      detail({ name: 'Theirs', version: 5 })
    );
    expect(await saved).toBe(true);

    expect(masterOf(COPY_ID).numInputs).toBe(1);
    edit(tab);
    await vi.waitFor(() => expect(masterOf(COPY_ID).numInputs).toBe(2));
    expect(masterOf(ID)).toMatchObject({
      name: 'Theirs',
      version: 5,
      numInputs: 0,
      circuit: { components: [] }
    });
    expect(metadataStore.getMetadata(tab)!.id).toBe(COPY_ID);
  });

  it('reloads a component in its tab, without the edits', async () => {
    choose('reload');
    const tab = await dirtyComponentTab();
    const other = new Project();
    projectService.addOpenComponent(other);

    const saved = service.save(tab);
    await refuse(`${COMPONENTS}/${ID}`);
    (await vi.waitFor(() => http.expectOne(`${COMPONENTS}/${ID}`))).flush(
      detail({ version: 5 })
    );
    expect(await saved).toBe(false);

    const [reloaded, second] = projectService.openComponents();
    expect(second).toBe(other);
    expect(reloaded).not.toBe(tab);
    expect(projectService.activeProject()).toBe(reloaded);
    expect(tab.destroyed).toBe(true);
    expect([...reloaded.components]).toHaveLength(0);
    expect(metadataStore.getMetadata(reloaded)!.version).toBe(5);
    expect(metadataStore.isDirty(reloaded)).toBe(false);
    expect(masterOf(ID)).toMatchObject({ version: 5, numInputs: 0 });
  });

  it('keeps the board when reloading fails', async () => {
    choose('reload');
    const project = dirtyProject();

    const saved = service.save(project);
    await refuse(`${PROJECTS}/${ID}`);
    (await vi.waitFor(() => http.expectOne(`${PROJECTS}/${ID}`))).flush(
      { code: 'internal', message: 'nope' },
      { status: 500, statusText: 'Server Error' }
    );

    expect(await saved).toBe(false);
    expect(projectService.mainProject()).toBe(project);
    expect(metadataStore.isDirty(project)).toBe(true);
  });

  it('shows one toast for a failed cloud save', async () => {
    const project = dirtyProject();
    const toasts = TestBed.inject(ToastService);
    const plain = vi.spyOn(toasts, 'error');
    const offer = vi.spyOn(toasts, 'errorWithActions');

    const requested = TestBed.inject(SaveCoordinatorService).requestSave(
      project
    );
    (await expectGzipped(http, `${PROJECTS}/${ID}`)).flush(
      { code: 'internal', message: 'nope' },
      { status: 500, statusText: 'Server Error' }
    );
    await requested;

    expect(offer).toHaveBeenCalledOnce();
    expect(plain).not.toHaveBeenCalled();
  });

  it('passes any other failure on without asking', async () => {
    const project = dirtyProject();

    const saved = service.save(project);
    (await expectGzipped(http, `${PROJECTS}/${ID}`)).flush(
      { code: 'internal', message: 'nope' },
      { status: 500, statusText: 'Server Error' }
    );

    await expect(saved).rejects.toThrow();
    expect(dialogOpen).not.toHaveBeenCalled();
  });
});
