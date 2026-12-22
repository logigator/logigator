import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  WritableSignal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  isApiError,
  MAX_MODERATION_NOTE_LENGTH,
  type ModerationAction,
  type ModerationActionRequest,
  type ModerationReport
} from '@logigator/contract';
import {
  LgButton,
  LgFormField,
  LgMessage,
  LgTag,
  LgTextarea
} from '@logigator/ui';
import { ModerationApiService } from '../../api/services/moderation-api.service';
import { CircuitPreview } from '../../documents/circuit-preview';
import { reportReasonLabel } from '../../documents/report-reason-label';
import { VisibilityTag } from '../../documents/visibility-tag';
import { genericFailureKey } from '../../forms/api-failure';
import { SiteLinks } from '../../layout/site-links';
import { SectionError } from '../../states/section-error';
import { languageName } from '../../translation/language-name';
import { TranslateDirective } from '../../translation/translate.directive';
import { TranslationKey } from '../../translation/translation-key.model';
import { TranslationService } from '../../translation/translation.service';
import { SessionService } from '../../user/session.service';
import { signInUrl } from '../../user/sign-in-url';
import { communityKindFromApi } from '../community/community-kind';

interface Outcome {
  action: ModerationAction;
  ownerMailed: boolean;
}

/** The text field an action needs before it is confirmed. */
interface ActionField {
  id: string;
  rows: number;
  label: TranslationKey;
  hint: string;
  value: WritableSignal<string>;
}

/**
 * One report for a moderator: the report, the document as it is now, and a
 * button per action open for it. An action takes a second, confirming click,
 * after its text where it needs one.
 *
 * The report is read from the browser only, so the server render shows the
 * loading state and nothing about the report. `authGuard` keeps a signed-out
 * visitor off the page; a signed-in account the API does not list as a
 * moderator gets a state of its own.
 *
 * Everything the report quotes is untrusted text under review, so the name,
 * description and explanation are shown as plain text, never rendered.
 */
@Component({
  selector: 'web-moderation-page',
  imports: [
    CircuitPreview,
    FormsModule,
    LgButton,
    LgFormField,
    LgMessage,
    LgTag,
    LgTextarea,
    SectionError,
    TranslateDirective,
    VisibilityTag
  ],
  templateUrl: './moderation-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ModerationPage {
  private readonly moderationApi = inject(ModerationApiService);
  private readonly translation = inject(TranslationService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly links = inject(SiteLinks);

  private readonly reportId =
    inject(ActivatedRoute).snapshot.paramMap.get('reportId') ?? '';

  protected readonly MAX_NOTE_LENGTH = MAX_MODERATION_NOTE_LENGTH;
  protected readonly PREVIEW_SIZES = '(min-width: 768px) 224px, 100vw';

  protected readonly report = signal<ModerationReport | null>(null);
  protected readonly outcome = signal<Outcome | null>(null);
  /** Why the page cannot show the report at all. */
  protected readonly ended = signal<'forbidden' | 'gone' | null>(null);
  /** Why the first read failed; a failed reload goes to {@link notice}. */
  protected readonly failure = signal<TranslationKey | null>(null);
  /** Said above the actions: a conflict, or a request that failed. */
  protected readonly notice = signal<TranslationKey | null>(null);
  protected readonly retrying = signal(false);
  protected readonly submitting = signal(false);
  protected readonly attempted = signal(false);

  /** The action whose button was clicked and that waits for its confirmation. */
  protected readonly pending = signal<ModerationAction | null>(null);
  protected readonly reason = signal('');
  protected readonly note = signal('');

  protected readonly document = computed(() => this.report()?.document ?? null);

  protected readonly heading = computed<TranslationKey>(() => {
    if (this.report()?.source === 'reader') return 'pages.moderation.byReader';
    return this.confirmsMachineHide()
      ? 'pages.moderation.hiddenAutomatically'
      : 'pages.moderation.byTextCheck';
  });

  protected readonly reasonLabel = computed(() => {
    const report = this.report();
    return report ? reportReasonLabel(this.translation, report.reason) : '';
  });

  protected readonly reportedAt = computed(() => {
    const report = this.report();
    return report
      ? new Intl.DateTimeFormat(this.translation.activeLang(), {
          dateStyle: 'medium',
          timeStyle: 'short'
        }).format(new Date(report.createdAt))
      : '';
  });

  protected readonly documentHref = computed(() => {
    const report = this.report();
    const document = this.document();
    return report && document
      ? this.links.communityDocument(
          communityKindFromApi(report.kind),
          document.link
        )
      : '';
  });

  /** A hide of a document the machine hid confirms it rather than hiding it. */
  private readonly confirmsMachineHide = computed(
    () => this.document()?.hiddenBy === 'machine'
  );

  protected readonly field = computed<ActionField | null>(() => {
    switch (this.pending()) {
      case 'hide':
        return {
          id: 'moderation-reason',
          rows: 4,
          label: 'pages.moderation.reasonLabel',
          hint: this.translation.translate('pages.moderation.reasonHint', {
            language: languageName(
              this.document()?.ownerLanguage ?? '',
              this.translation.activeLang()
            )
          }),
          value: this.reason
        };
      case 'dismiss':
        return {
          id: 'moderation-note',
          rows: 3,
          label: 'pages.moderation.noteLabel',
          hint: this.translation.translate('pages.moderation.noteHint'),
          value: this.note
        };
      default:
        return null;
    }
  });

  /** What confirming the pending action sends, or null while it lacks its text. */
  private readonly body = computed<ModerationActionRequest | null>(() => {
    switch (this.pending()) {
      case 'unhide':
        return { action: 'unhide' };
      case 'hide': {
        const reason = this.reason().trim();
        return reason ? { action: 'hide', reason } : null;
      }
      case 'dismiss': {
        const note = this.note().trim();
        return note ? { action: 'dismiss', note } : null;
      }
      default:
        return null;
    }
  });

  protected readonly draftMissing = computed(
    () => this.attempted() && this.body() === null
  );

  protected readonly doneKey = computed<TranslationKey | null>(() => {
    switch (this.outcome()?.action) {
      case 'hide':
        return this.confirmsMachineHide()
          ? 'pages.moderation.done.keptHidden'
          : 'pages.moderation.done.hide';
      case 'unhide':
        return 'pages.moderation.done.unhide';
      case 'dismiss':
        return 'pages.moderation.done.dismiss';
      default:
        return null;
    }
  });

  constructor() {
    afterNextRender(() => void this.load());
  }

  protected actionLabel(action: ModerationAction): TranslationKey {
    switch (action) {
      case 'hide':
        return this.confirmsMachineHide()
          ? 'pages.moderation.actions.keepHidden'
          : 'pages.moderation.actions.hide';
      case 'unhide':
        return 'pages.moderation.actions.unhide';
      case 'dismiss':
        return 'pages.moderation.actions.dismiss';
    }
  }

  protected async retry(): Promise<void> {
    this.retrying.set(true);
    await this.load();
    this.retrying.set(false);
  }

  protected choose(action: ModerationAction): void {
    this.pending.set(action);
    this.attempted.set(false);
  }

  protected cancel(): void {
    this.pending.set(null);
    this.attempted.set(false);
  }

  protected async confirm(): Promise<void> {
    const action = this.pending();
    if (!action || this.submitting()) return;
    this.attempted.set(true);
    const body = this.body();
    if (!body) return;

    this.notice.set(null);
    this.submitting.set(true);
    try {
      const { ownerMailed } = await firstValueFrom(
        this.moderationApi.act(this.reportId, body)
      );
      this.outcome.set({ action, ownerMailed });
    } catch (error) {
      if (isApiError(error, 'conflict')) {
        this.notice.set('pages.moderation.conflict');
        await this.load();
      } else if (!this.settle(error)) {
        this.notice.set(genericFailureKey(error));
      }
    } finally {
      this.submitting.set(false);
    }
  }

  /**
   * Answers the failures that end the page rather than the attempt: a report
   * that is gone, an account that may not moderate, and a session that ended
   * since the guard let the visitor in. The session is forgotten before the
   * sign-in form opens, or its guest guard would send the visitor back here.
   */
  private settle(error: unknown): boolean {
    if (isApiError(error, 'not_found')) {
      this.ended.set('gone');
    } else if (isApiError(error, 'forbidden')) {
      this.ended.set('forbidden');
    } else if (isApiError(error, 'unauthorized')) {
      this.session.signedOut();
      void this.router.navigateByUrl(
        signInUrl(this.router, this.links.login(), this.router.url)
      );
    } else {
      return false;
    }
    return true;
  }

  /**
   * Reads the report, again after a conflict. A draft already typed survives
   * the reload, and the pending action is dropped once it has closed.
   */
  private async load(): Promise<void> {
    try {
      const report = await firstValueFrom(
        this.moderationApi.report(this.reportId)
      );
      if (this.report() === null) {
        this.reason.set(report.document?.suggestedReason ?? '');
        this.note.set(
          this.translation.translate('pages.moderation.dismissNoteDefault')
        );
      }
      this.report.set(report);
      this.failure.set(null);
      const pending = this.pending();
      if (pending && !report.actions.includes(pending)) this.cancel();
    } catch (error) {
      if (this.settle(error)) return;
      // A failed reload keeps the report on the page and says so there.
      if (this.report()) this.notice.set(genericFailureKey(error));
      else this.failure.set(genericFailureKey(error));
    }
  }
}
