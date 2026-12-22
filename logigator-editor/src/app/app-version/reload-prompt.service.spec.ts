import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DialogService } from '@logigator/ui';
import { configureTestBed } from '../../testing/configure-test-bed';
import { ProjectMetadataStore } from '../persistence/project-metadata.store';
import { Project } from '../project/project';
import type { ReloadChoice } from '../ui/dialogs/reload-dialog/reload-dialog.component';
import { SaveCoordinatorService } from '../ui/save-coordinator.service';
import { ReloadPromptService } from './reload-prompt.service';

describe('ReloadPromptService', () => {
  let service: ReloadPromptService;
  let store: ProjectMetadataStore;
  let reload: ReturnType<typeof vi.fn<() => void>>;
  let projects: Project[];

  function choose(...choices: (ReloadChoice | undefined)[]) {
    const open = vi.spyOn(TestBed.inject(DialogService), 'open');
    for (const choice of choices) {
      open.mockReturnValueOnce({ onClose: of(choice) } as never);
    }
    return open;
  }

  function dirtyProject(id: string): Project {
    const project = new Project();
    projects.push(project);
    store.register(project, {
      id,
      name: id,
      type: 'project',
      source: 'browser',
      visibility: 'private'
    });
    store.markDirty(project);
    return project;
  }

  beforeEach(() => {
    projects = [];
    configureTestBed();
    service = TestBed.inject(ReloadPromptService);
    store = TestBed.inject(ProjectMetadataStore);
    reload = vi.fn<() => void>();
    vi.spyOn(service, 'reload').mockImplementation(reload);
  });

  afterEach(() => {
    for (const project of projects) project.destroy({ children: true });
    vi.restoreAllMocks();
  });

  it('saves every changed document before it reloads', async () => {
    dirtyProject('a');
    dirtyProject('b');
    choose('save');
    vi.spyOn(
      TestBed.inject(SaveCoordinatorService),
      'requestSave'
    ).mockImplementation(async (project) => store.clearDirty(project));
    reload.mockImplementation(() => expect(store.anyDirty()).toBe(false));

    await service.offer('newVersion');

    expect(reload).toHaveBeenCalledOnce();
  });

  it('asks again instead of reloading when a save did not go through', async () => {
    dirtyProject('a');
    const open = choose('save', undefined);
    vi.spyOn(
      TestBed.inject(SaveCoordinatorService),
      'requestSave'
    ).mockResolvedValue();

    await service.offer('newVersion');

    expect(open).toHaveBeenCalledTimes(2);
    expect(reload).not.toHaveBeenCalled();
  });
});
