import { Component, inject } from '@angular/core';
import { ConfirmationService, LgButton, LgDialogContent } from '@logigator/ui';
import { TranslateDirective } from '../../../translation/translate.directive';
import { TranslationService } from '../../../translation/translation.service';

export interface SaveConflictDialogData {
  name: string;
}

/** Dismissing the dialog leaves the board unsaved and as it is. */
export type SaveConflictChoice = 'copy' | 'reload' | 'overwrite';

/**
 * Asks what to do with a board whose cloud document was changed elsewhere.
 * Collects the choice only. Overwriting destroys somebody's saved work, so it
 * takes a second confirmation.
 */
@Component({
  selector: 'app-save-conflict-dialog',
  imports: [LgButton, TranslateDirective],
  templateUrl: './save-conflict-dialog.component.html'
})
export class SaveConflictDialogComponent extends LgDialogContent<
  SaveConflictDialogData,
  SaveConflictChoice
> {
  private readonly confirmationService = inject(ConfirmationService);
  private readonly translation = inject(TranslationService);

  protected readonly name = this.dialogData?.name ?? '';

  protected copy(): void {
    this.dialogRef.close('copy');
  }

  protected reload(): void {
    this.dialogRef.close('reload');
  }

  protected confirmOverwrite(event: Event): void {
    this.confirmationService.confirm({
      key: 'inline',
      target: event.currentTarget as HTMLElement,
      message: this.translation.translate('saveConflict.overwriteConfirm'),
      acceptButtonProps: { severity: 'danger' },
      acceptLabel: this.translation.translate('saveConflict.overwrite'),
      rejectButtonProps: { severity: 'secondary', outlined: true },
      rejectLabel: this.translation.translate('common.cancel'),
      accept: () => this.dialogRef.close('overwrite')
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}
