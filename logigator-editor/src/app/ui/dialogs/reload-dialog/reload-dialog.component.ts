import { Component, inject } from '@angular/core';
import { LgButton, LgDialogContent } from '@logigator/ui';
import { ProjectMetadataStore } from '../../../persistence/project-metadata.store';
import { TranslateDirective } from '../../../translation/translate.directive';

/** Dismissing the dialog means later. */
export type ReloadChoice = 'save' | 'reload';

/**
 * Says that a newer version is out and offers to reload the page. Collects the
 * choice only; `ReloadPromptService` saves and reloads.
 */
@Component({
  selector: 'app-reload-dialog',
  imports: [LgButton, TranslateDirective],
  templateUrl: './reload-dialog.component.html'
})
export class ReloadDialogComponent extends LgDialogContent<void, ReloadChoice> {
  protected readonly unsaved = inject(ProjectMetadataStore).anyDirty;

  protected save(): void {
    this.dialogRef.close('save');
  }

  protected reload(): void {
    this.dialogRef.close('reload');
  }

  protected later(): void {
    this.dialogRef.close();
  }
}
