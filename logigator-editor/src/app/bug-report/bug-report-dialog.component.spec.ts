import { beforeEach, describe, expect, it, vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DialogConfig, DialogRef } from '@logigator/ui';
import type { UserResponse } from '@logigator/contract';
import { configureTestBed } from '../../testing/configure-test-bed';
import { makeUser } from '../../testing/user-fixtures';
import { UserService } from '../user/user.service';
import {
  BugReportDialogComponent,
  type BugReportDialogData
} from './bug-report-dialog.component';

describe('BugReportDialogComponent', () => {
  const user = signal<UserResponse | null>(null);
  const close = vi.fn();

  beforeEach(() => {
    user.set(null);
    close.mockReset();
  });

  async function open(data: BugReportDialogData) {
    configureTestBed([
      { provide: DialogRef, useValue: { close } },
      { provide: DialogConfig, useValue: { data } },
      { provide: UserService, useValue: { user } }
    ]);
    const fixture = TestBed.createComponent(BugReportDialogComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return {
      root,
      type: (selector: string, value: string) => {
        const field = root.querySelector<HTMLInputElement>(selector)!;
        field.value = value;
        field.dispatchEvent(new Event('input'));
      },
      send: async () => {
        [...root.querySelectorAll('button')].at(-1)!.click();
        await fixture.whenStable();
      }
    };
  }

  it('sends a manual report only once both answers are long enough', async () => {
    const dialog = await open({ mode: 'manual' });
    dialog.type('#bug-report-steps', 'I rotated an AND gate twice');
    dialog.type('#bug-report-problem', `lol${' '.repeat(30)}`);
    await dialog.send();
    expect(close).not.toHaveBeenCalled();
    expect(dialog.root.querySelectorAll('[role=alert]')).toHaveLength(1);

    dialog.type('#bug-report-problem', 'Its wires were left behind');
    await dialog.send();
    expect(close).toHaveBeenCalledExactlyOnceWith({
      message:
        'What I did:\nI rotated an AND gate twice\n\n' +
        'What went wrong:\nIts wires were left behind'
    });
  });

  it('refuses a mistyped address, and sends a valid one', async () => {
    const dialog = await open({ mode: 'error', error: { message: 'boom' } });
    dialog.type('#bug-report-email', 'reader@');
    await dialog.send();
    expect(close).not.toHaveBeenCalled();

    dialog.type('#bug-report-email', 'reader@example.test');
    await dialog.send();
    expect(close).toHaveBeenCalledExactlyOnceWith({
      message: '',
      contactEmail: 'reader@example.test'
    });
  });

  it('asks a signed-in user for no address', async () => {
    user.set(makeUser('ada'));
    const dialog = await open({ mode: 'manual' });
    expect(dialog.root.querySelector('#bug-report-email')).toBeNull();
  });
});
