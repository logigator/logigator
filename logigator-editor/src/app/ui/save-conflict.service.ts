import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { documentNameSchema, isApiError } from '@logigator/contract';
import { DialogService } from '@logigator/ui';
import { DialogId } from '../analytics/analytics.mapping';
import { LoggingService } from '../logging/logging.service';
import { ToastService } from '../logging/toast.service';
import { ConflictResolutionService } from '../persistence/conflict-resolution.service';
import { PersistenceService } from '../persistence/persistence.service';
import { ProjectMetadataStore } from '../persistence/project-metadata.store';
import { Project } from '../project/project';
import { TranslationService } from '../translation/translation.service';
import {
  SaveConflictChoice,
  SaveConflictDialogComponent
} from './dialogs/save-conflict-dialog/save-conflict-dialog.component';

/**
 * Saves a document and asks what to do when the cloud holds a version this
 * editor hasn't seen: keep the edits as a copy, drop them, or replace that
 * version.
 */
@Injectable({ providedIn: 'root' })
export class SaveConflictService {
  private readonly persistence = inject(PersistenceService);
  private readonly resolution = inject(ConflictResolutionService);
  private readonly metadataStore = inject(ProjectMetadataStore);
  private readonly dialogService = inject(DialogService);
  private readonly translation = inject(TranslationService);
  private readonly toast = inject(ToastService);
  private readonly logging = inject(LoggingService);

  // Saves of one document share a request, so its refusal reaches each of them.
  private readonly _pending = new WeakMap<Project, Promise<boolean>>();

  /**
   * Resolves whether the edits are stored now, under this document or a copy.
   * Any failure but a conflict rejects, as {@link PersistenceService} does.
   */
  async save(project: Project): Promise<boolean> {
    try {
      await this.persistence.saveProject(project);
      return true;
    } catch (err) {
      if (!isApiError(err, 'version_conflict')) throw err;
      return this._resolveOnce(project);
    }
  }

  private _resolveOnce(project: Project): Promise<boolean> {
    const pending = this._pending.get(project);
    if (pending) return pending;
    const resolved = this._resolve(project).finally(() =>
      this._pending.delete(project)
    );
    this._pending.set(project, resolved);
    return resolved;
  }

  private async _resolve(project: Project): Promise<boolean> {
    const metadata = this.metadataStore.getMetadata(project);
    if (!metadata) return false;
    this.logging.info(
      'Cloud save refused: the document was changed elsewhere',
      'SaveConflictService'
    );

    switch (await this._prompt(metadata.name)) {
      case 'copy':
        return this._saveAsCopy(project, metadata.name);
      case 'overwrite':
        return this._overwrite(project);
      case 'reload':
        await this.resolution.reload(project);
        return false;
      default:
        return false;
    }
  }

  private async _saveAsCopy(project: Project, name: string): Promise<boolean> {
    const copyName = this._copyName(name);
    try {
      await this.resolution.saveAsCopy(project, copyName);
    } catch {
      return false; // already reported
    }
    this.toast.success(
      this.translation.translate('saveConflict.copySaved', { name: copyName }),
      'SaveConflictService'
    );
    return true;
  }

  private async _overwrite(project: Project): Promise<boolean> {
    try {
      await this.persistence.saveProject(project, { overwrite: true });
      return true;
    } catch (err) {
      // Changed once more since the choice, which only covered what was known.
      if (isApiError(err, 'version_conflict')) return this._resolve(project);
      return false; // already reported
    }
  }

  /** The name with a copy suffix, shortened to what the API accepts. */
  private _copyName(name: string): string {
    const suffix = ` ${this.translation.translate('saveConflict.copySuffix')}`;
    const base = [
      ...(name.endsWith(suffix) ? name.slice(0, -suffix.length) : name)
    ];
    while (
      base.length > 1 &&
      !documentNameSchema.safeParse(base.join('') + suffix).success
    ) {
      base.pop();
    }
    return base.join('').trimEnd() + suffix;
  }

  private _prompt(name: string): Promise<SaveConflictChoice | undefined> {
    const ref = this.dialogService.open(SaveConflictDialogComponent, {
      header: this.translation.translate('saveConflict.header'),
      width: '32rem',
      modal: true,
      closable: true,
      telemetryId: DialogId.SaveConflict,
      data: { name }
    });
    if (!ref) return Promise.resolve(undefined);
    return firstValueFrom(ref.onClose);
  }
}
