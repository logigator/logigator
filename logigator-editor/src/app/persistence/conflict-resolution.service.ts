import { inject, Injectable } from '@angular/core';
import { Location } from '@angular/common';
import { AnalyticsService } from '../analytics/analytics.service';
import { AnalyticsEvent } from '../analytics/analytics.mapping';
import { CustomComponentRegistry } from '../components/custom/custom-component-registry.service';
import { DefinitionBindingService } from '../custom-component/definition-binding.service';
import { LoggingService } from '../logging/logging.service';
import { ToastService } from '../logging/toast.service';
import { Project } from '../project/project';
import { ProjectService } from '../project/project.service';
import { WireRepairService } from '../project/wire-repair.service';
import { TranslationService } from '../translation/translation.service';
import { formatHttpError } from './persistence-errors';
import { PersistenceService } from './persistence.service';
import {
  ProjectMetadata,
  ProjectMetadataStore
} from './project-metadata.store';
import { ServerPersistenceGateway } from './server/server-persistence.gateway';

/**
 * The two ways out of a refused cloud save that change which document an open
 * editor stands for. Saving over the other version is
 * {@link PersistenceService.saveProject} with `overwrite`.
 */
@Injectable({ providedIn: 'root' })
export class ConflictResolutionService {
  private readonly persistence = inject(PersistenceService);
  private readonly server = inject(ServerPersistenceGateway);
  private readonly metadataStore = inject(ProjectMetadataStore);
  private readonly projectService = inject(ProjectService);
  private readonly registry = inject(CustomComponentRegistry);
  private readonly bindings = inject(DefinitionBindingService);
  private readonly wireRepair = inject(WireRepairService);
  private readonly location = inject(Location);
  private readonly toast = inject(ToastService);
  private readonly translation = inject(TranslationService);
  private readonly logging = inject(LoggingService);
  private readonly analytics = inject(AnalyticsService);

  /**
   * Creates a private cloud document of the same kind from the open board,
   * which continues as that document with its undo history. Nothing changes
   * when the create is refused. A failure is reported and rejects.
   */
  async saveAsCopy(project: Project, name: string): Promise<void> {
    const metadata = this.metadataStore.getMetadata(project);
    if (metadata?.source !== 'server') throw new Error('Not a cloud document');
    this.persistence.assertCloudSavable(project, metadata.name);

    try {
      if (metadata.type === 'comp') {
        await this._copyComponent(project, metadata, name);
      } else {
        await this.server.promoteToServer(project, name, 'private');
      }
    } catch (err) {
      this.server.reportSaveError(err, metadata.type);
      throw err;
    }

    if (this.projectService.mainProject() === project) {
      const { id } = this.metadataStore.getMetadata(project)!;
      const route = metadata.type === 'comp' ? 'component' : 'project';
      this.location.go(`/${route}/${id}`);
    }
    this.analytics.capture(AnalyticsEvent.ProjectSaved, {
      source: 'server',
      type: metadata.type
    });
  }

  /**
   * Replaces the open board with the version in the cloud, dropping its edits.
   * A failed load is toasted and leaves the board as it is.
   */
  async reload(project: Project): Promise<void> {
    const metadata = this.metadataStore.getMetadata(project);
    if (metadata?.source !== 'server') return;
    const { id, type } = metadata;

    if (this.projectService.mainProject() !== project) {
      await this._reloadTab(project, id);
    } else if (type === 'comp') {
      await this.persistence.loadComponentAsMain(id, { skipUrlUpdate: true });
    } else {
      await this.persistence.loadProjectAsMain(id, { skipUrlUpdate: true });
    }
  }

  private async _copyComponent(
    project: Project,
    metadata: ProjectMetadata,
    name: string
  ): Promise<void> {
    const originalTypeId = this.registry.masterTypeIdForId(metadata.id);
    const original =
      originalTypeId !== undefined
        ? this.registry.getDefinition(originalTypeId)
        : undefined;
    if (!original) throw new Error('No master for the open component');
    const { symbol, description } = original;

    await this.metadataStore.withDirtyGuard(project, async () => {
      const created = await this.server.promoteComponentFromProject(project, {
        name,
        symbol,
        description,
        visibility: 'private'
      });
      const copyTypeId = this.registry.createMaster(
        { ...created, name, symbol, description },
        'server'
      );
      this.metadataStore.update(project, {
        id: created.id,
        version: created.version,
        visibility: created.visibility,
        name
      });
      this.bindings.bind(project, copyTypeId);
    });

    // The original's definition carries this board's edits, which its binding
    // wrote there.
    try {
      await this.server.refreshMaster(metadata.id);
    } catch (err) {
      this.logging.warn(
        `Could not refresh a component after copying it: ${formatHttpError(err)}`,
        'ConflictResolutionService'
      );
    }
  }

  private async _reloadTab(project: Project, id: string): Promise<void> {
    let loaded: { project: Project; masterTypeId: number };
    try {
      loaded = await this.persistence.loadServerComponent(id);
    } catch (err) {
      this.toast.error(
        this.translation.translate('persistence.componentLoadFailed'),
        'ConflictResolutionService',
        err
      );
      return;
    }

    // The tab can be closed while the load is running.
    if (!this.projectService.openComponents().includes(project)) {
      this._dispose(loaded.project);
      return;
    }
    this.bindings.release(project);
    this.bindings.bind(loaded.project, loaded.masterTypeId);
    this.projectService.replaceOpenComponent(project, loaded.project);
    this._dispose(project);
    this.wireRepair.offerRepairOnLoad(loaded.project);
  }

  private _dispose(project: Project): void {
    this.metadataStore.remove(project);
    project.destroy();
  }
}
