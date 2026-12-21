import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LgButton,
  LgDialogContent,
  LgFormField,
  LgInputText,
  LgMessage,
  LgTextarea
} from '@logigator/ui';
import { emailSchema } from '@logigator/contract';
import { TranslateDirective } from '../translation/translate.directive';
import { UserService } from '../user/user.service';

/** Error details surfaced when the dialog is opened by the global handler. */
export interface BugReportErrorContext {
  message: string;
  file?: string;
  line?: number;
  col?: number;
  stack?: string;
  /** Shared with the matching PostHog `$exception` event for cross-reference. */
  correlationId?: string;
}

export interface BugReportDialogData {
  /** `manual` = opened from the badge; `error` = opened by an uncaught error. */
  mode: 'manual' | 'error';
  error?: BugReportErrorContext;
}

export interface BugReportResult {
  /** Empty when an error report was sent without a description. */
  message: string;
  contactEmail?: string;
}

/** Per field; two of them stay well inside the contract's `userMessage` bound. */
const MESSAGE_MAX_LENGTH = 512;
const MANUAL_MIN_LENGTH = 20;

/**
 * Collects the description for a bug report. Opened manually it asks two
 * required questions; opened by an uncaught error it asks for one optional
 * note, since the error itself is worth sending. Any dismissal resolves to
 * `undefined`, meaning send nothing. `BugReportService` assembles the
 * surrounding context.
 */
@Component({
  selector: 'app-bug-report-dialog',
  imports: [
    FormsModule,
    LgButton,
    LgFormField,
    LgInputText,
    LgMessage,
    LgTextarea,
    TranslateDirective
  ],
  templateUrl: './bug-report-dialog.component.html'
})
export class BugReportDialogComponent extends LgDialogContent<
  BugReportDialogData,
  BugReportResult
> {
  protected readonly user = inject(UserService).user;

  protected readonly maxLength = MESSAGE_MAX_LENGTH;
  protected readonly minLength = MANUAL_MIN_LENGTH;
  protected readonly mode = this.dialogData?.mode ?? 'manual';
  protected readonly error = this.dialogData?.error;

  /** The one optional note of an error report. */
  protected readonly note = signal('');
  protected readonly steps = signal('');
  protected readonly problem = signal('');
  protected readonly email = signal('');

  /** Errors show from the first attempt to send, not while typing towards it. */
  protected readonly attempted = signal(false);

  private readonly stepsValid = computed(() => longEnough(this.steps()));
  private readonly problemValid = computed(() => longEnough(this.problem()));
  private readonly emailValid = computed(
    () =>
      this.user() !== null ||
      this.email().trim() === '' ||
      emailSchema.safeParse(this.email()).success
  );

  protected readonly stepsInvalid = computed(
    () => this.attempted() && !this.stepsValid()
  );
  protected readonly problemInvalid = computed(
    () => this.attempted() && !this.problemValid()
  );
  protected readonly emailInvalid = computed(
    () => this.attempted() && !this.emailValid()
  );

  protected send(): void {
    this.attempted.set(true);
    const described =
      this.mode === 'error' || (this.stepsValid() && this.problemValid());
    if (!described || !this.emailValid()) return;

    const email = this.user() ? '' : this.email().trim();
    this.dialogRef.close({
      message: this.message(),
      ...(email ? { contactEmail: email } : {})
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }

  /** The headings are for whoever reads the report, so they are not translated. */
  private message(): string {
    if (this.mode === 'error') return this.note().trim();
    return [
      `What I did:\n${this.steps().trim()}`,
      `What went wrong:\n${this.problem().trim()}`
    ].join('\n\n');
  }
}

function longEnough(value: string): boolean {
  return value.trim().length >= MANUAL_MIN_LENGTH;
}
