import { Component, inject } from '@angular/core';
import { LgButton, LgDialogContent } from '@logigator/ui';
import { ProjectMetadataStore } from '../../../persistence/project-metadata.store';
import { TranslateDirective } from '../../../translation/translate.directive';

/** `graphicsLost`: the browser took the board's WebGL context for good. */
export type ReloadReason = 'newVersion' | 'graphicsLost';

export interface ReloadDialogData {
  reason: ReloadReason;
}

/** Dismissing the dialog means later. */
export type ReloadChoice = 'save' | 'reload';

/**
 * Says why the page should be reloaded and offers to do it. Collects the
 * choice only; `ReloadPromptService` saves and reloads.
 */
@Component({
  selector: 'app-reload-dialog',
  imports: [LgButton, TranslateDirective],
  templateUrl: './reload-dialog.component.html'
})
export class ReloadDialogComponent extends LgDialogContent<
  ReloadDialogData,
  ReloadChoice
> {
  protected readonly reason = this.dialogData?.reason ?? 'newVersion';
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
