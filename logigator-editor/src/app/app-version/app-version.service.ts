import { DOCUMENT, inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { MetaResponse } from '@logigator/contract';
import { environment } from '../../environments/environment';
import { MetaApiService } from '../api/services/meta-api.service';
import { LoggingService } from '../logging/logging.service';
import { ToastService } from '../logging/toast.service';
import { ProjectService } from '../project/project.service';
import { TranslationService } from '../translation/translation.service';
import { WorkMode } from '../work-mode/work-mode.enum';
import { WorkModeService } from '../work-mode/work-mode.service';
import { LoadFailure, LoadFailuresService } from './load-failures.service';
import { ReloadPromptService } from './reload-prompt.service';

/** Survives a reload but not the tab: every open tab runs a build of its own. */
const OFFERED_KEY = 'logigator.version.offered';
/** Shortest time between two checks made for a tab coming back into view. */
const CHECK_INTERVAL_MS = 10 * 60_000;
/** How often a held-back offer looks for a moment that interrupts nothing. */
const IDLE_POLL_MS = 1000;

/**
 * Notices that the server moved on to another version than this page runs, and
 * offers a reload once per version. Checked at startup, when the tab becomes
 * visible again, and when a part of the build is missing, which is what a page
 * restored from the browser's cache runs into after a deploy.
 *
 * Without a stamped build on both ends there is nothing to compare, so a
 * development build never asks.
 */
@Injectable({ providedIn: 'root' })
export class AppVersionService {
  private readonly document = inject(DOCUMENT);
  private readonly metaApi = inject(MetaApiService);
  private readonly loadFailures = inject(LoadFailuresService);
  private readonly reloadPrompt = inject(ReloadPromptService);
  private readonly projectService = inject(ProjectService);
  private readonly workModeService = inject(WorkModeService);
  private readonly toast = inject(ToastService);
  private readonly logging = inject(LoggingService);
  private readonly translation = inject(TranslationService);

  private _started = false;
  private _lastCheck = 0;
  private _offered: string | null = null;
  private _offerOpen = false;
  private _idleTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly _pressedPointers = new Set<number>();

  public start(): void {
    if (this._started) return;
    this._started = true;

    const press = (event: PointerEvent) =>
      this._pressedPointers.add(event.pointerId);
    const release = (event: PointerEvent) =>
      this._pressedPointers.delete(event.pointerId);
    this.document.addEventListener('pointerdown', press, true);
    this.document.addEventListener('pointerup', release, true);
    this.document.addEventListener('pointercancel', release, true);

    this.loadFailures.failures$.subscribe(
      (failure) => void this._onLoadFailure(failure)
    );
    this.document.addEventListener('visibilitychange', () => {
      if (
        this.document.visibilityState === 'visible' &&
        Date.now() - this._lastCheck >= CHECK_INTERVAL_MS
      ) {
        void this._check(firstValueFrom(this.metaApi.get()));
      }
    });
    void this._check(this.metaApi.getShared());
  }

  private async _check(meta: Promise<MetaResponse>): Promise<void> {
    const version = await this._otherVersion(meta);
    if (version && !this._wasOffered(version)) this._offerWhenIdle(version);
  }

  /** The server's version where it differs from this build's. */
  private async _otherVersion(
    meta: Promise<MetaResponse>
  ): Promise<string | null> {
    this._lastCheck = Date.now();
    try {
      const { build } = await meta;
      return environment.buildCommit &&
        build.commit &&
        build.version !== environment.version
        ? build.version
        : null;
    } catch {
      // Offline, or an API that is down: nothing is known about its version.
      return null;
    }
  }

  private async _onLoadFailure({
    error,
    context,
    explained
  }: LoadFailure): Promise<void> {
    const version = await this._otherVersion(
      firstValueFrom(this.metaApi.get())
    );
    const offer = version !== null && !this._wasOffered(version);
    if (!explained) {
      if (this._offerOpen || (offer && !this._isBusy())) {
        // The offer explains it.
        this.logging.warn(error, context);
      } else {
        this.toast.errorWithAction(
          this.translation.translate('editor.partLoadFailed'),
          context,
          {
            label: this.translation.translate('reloadDialog.reload'),
            handler: () => this.reloadPrompt.reload()
          },
          error
        );
      }
    }
    if (offer) this._offerWhenIdle(version);
  }

  private _offerWhenIdle(version: string): void {
    if (this._idleTimer !== null) clearTimeout(this._idleTimer);
    this._idleTimer = null;
    if (this._isBusy()) {
      this._idleTimer = setTimeout(
        () => this._offerWhenIdle(version),
        IDLE_POLL_MS
      );
      return;
    }
    this._markOffered(version);
    this._offerOpen = true;
    void this.reloadPrompt
      .offer('newVersion')
      .finally(() => (this._offerOpen = false));
  }

  /** Whether a modal would interrupt a gesture, a simulation or a dialog. */
  private _isBusy(): boolean {
    return (
      this._pressedPointers.size > 0 ||
      this.workModeService.mode() === WorkMode.SIMULATION ||
      !!this.projectService.activeProject()?.actionManager.locked ||
      this.document.querySelector('[aria-modal="true"]') !== null
    );
  }

  private _wasOffered(version: string): boolean {
    if (this._offered === version) return true;
    try {
      return sessionStorage.getItem(OFFERED_KEY) === version;
    } catch {
      return false;
    }
  }

  private _markOffered(version: string): void {
    this._offered = version;
    try {
      sessionStorage.setItem(OFFERED_KEY, version);
    } catch {
      // Storage is off: a reload that gets the old page again asks again.
    }
  }
}
