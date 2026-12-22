import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import {
  Confirmation,
  ConfirmationService,
  DialogConfig,
  DialogRef
} from '@logigator/ui';
import { configureTestBed } from '../../../../testing/configure-test-bed';
import { SaveConflictDialogComponent } from './save-conflict-dialog.component';

describe('SaveConflictDialogComponent', () => {
  it('chooses overwrite only once the second confirmation is accepted', async () => {
    const ref = new DialogRef();
    const closed = vi.fn();
    ref.onClose.subscribe(closed);
    const confirm = vi.fn<(confirmation: Confirmation) => void>();
    configureTestBed([
      { provide: DialogRef, useValue: ref },
      { provide: DialogConfig, useValue: { data: { name: 'Board' } } },
      { provide: ConfirmationService, useValue: { confirm } }
    ]);
    const fixture = TestBed.createComponent(SaveConflictDialogComponent);
    await fixture.whenStable();

    const overwrite = (fixture.nativeElement as HTMLElement).querySelector(
      '[aria-describedby="save-conflict-overwrite"]'
    ) as HTMLButtonElement;
    overwrite.click();
    expect(closed).not.toHaveBeenCalled();

    confirm.mock.calls[0][0].accept!();
    expect(closed).toHaveBeenCalledWith('overwrite');
  });
});
