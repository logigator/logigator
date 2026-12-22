import { Component, type Signal } from '@angular/core';
import { LgButton, LgDialogContent, LgList, LgListItem } from '@logigator/ui';
import type { RecoveryCopy } from '../../../persistence/recovery/recovery-copy.store';
import { RelativeTimePipe } from '../../../utils/relative-time/relative-time.pipe';
import { TranslateDirective } from '../../../translation/translate.directive';

export interface RecoveryDialogData {
  /** Live: a restored or discarded copy leaves the list. */
  offers: Signal<readonly RecoveryCopy[]>;
  restore: (copy: RecoveryCopy) => void;
  discard: (copy: RecoveryCopy) => void;
}

/**
 * Lists the unsaved circuits closed tabs left behind, each to restore or
 * discard. Dismissing keeps them all.
 */
@Component({
  selector: 'app-recovery-dialog',
  imports: [LgButton, LgList, LgListItem, TranslateDirective, RelativeTimePipe],
  templateUrl: './recovery-dialog.component.html'
})
export class RecoveryDialogComponent extends LgDialogContent<
  RecoveryDialogData,
  void
> {
  protected readonly data = this.dialogData!;

  protected close(): void {
    this.dialogRef.close();
  }
}
