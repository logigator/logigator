import { DOCUMENT, inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { DialogService } from '@logigator/ui';
import { DialogId } from '../analytics/analytics.mapping';
import { ProjectMetadataStore } from '../persistence/project-metadata.store';
import { UnsavedChangesGuard } from '../persistence/unsaved-changes.guard';
import { TranslationService } from '../translation/translation.service';
import { ReloadDialogComponent } from '../ui/dialogs/reload-dialog/reload-dialog.component';
import { SaveCoordinatorService } from '../ui/save-coordinator.service';

/** Offers a reload, with a save first where there is unsaved work. */
@Injectable({ providedIn: 'root' })
export class ReloadPromptService {
  private readonly document = inject(DOCUMENT);
  private readonly dialogService = inject(DialogService);
  private readonly translation = inject(TranslationService);
  private readonly metadataStore = inject(ProjectMetadataStore);
  private readonly saveCoordinator = inject(SaveCoordinatorService);
  private readonly unsavedChangesGuard = inject(UnsavedChangesGuard);

  /**
   * Resolves once the user put the reload off. A save that was cancelled or
   * failed asks again, so work is only ever dropped by an explicit choice.
   */
  public async offer(): Promise<void> {
    for (;;) {
      const choice = await firstValueFrom(
        this.dialogService.open(ReloadDialogComponent, {
          header: this.translation.translate('reloadDialog.newVersion.header'),
          width: '28rem',
          modal: true,
          closable: true,
          telemetryId: DialogId.NewVersion
        }).onClose
      );
      if (!choice) return;
      if (choice === 'save' && !(await this._saveAll())) continue;

      // The dialog settled the question the browser would ask again.
      this.unsavedChangesGuard.detach();
      this.reload();
      return;
    }
  }

  /** Reloads the page; the browser asks first while work is unsaved. */
  public reload(): void {
    this.document.defaultView?.location.reload();
  }

  private async _saveAll(): Promise<boolean> {
    for (const { project } of this.metadataStore.getAllHandles()) {
      if (!this.metadataStore.isDirty(project)) continue;
      await this.saveCoordinator.requestSave(project);
      if (this.metadataStore.isDirty(project)) return false;
    }
    return !this.metadataStore.anyDirty();
  }
}
