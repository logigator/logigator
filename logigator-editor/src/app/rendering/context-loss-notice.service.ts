import { DOCUMENT, effect, inject, Injectable, Injector } from '@angular/core';
import { ReloadPromptService } from '../app-version/reload-prompt.service';
import { LoggingService } from '../logging/logging.service';
import { RendererService } from './renderer.service';

/** How long a browser gets to hand the graphics context back. Most take well
 * under a second. */
const RESTORE_GRACE_MS = 5000;

/**
 * Offers to save and reload when a lost graphics context does not return, and
 * takes the offer back if it does after all. Only time in view counts: a
 * browser may leave a background tab without a context until it is shown.
 */
@Injectable({ providedIn: 'root' })
export class ContextLossNoticeService {
  private readonly document = inject(DOCUMENT);
  private readonly rendererService = inject(RendererService);
  private readonly reloadPrompt = inject(ReloadPromptService);
  private readonly logging = inject(LoggingService);
  private readonly injector = inject(Injector);

  private _started = false;

  public start(): void {
    if (this._started) return;
    this._started = true;
    effect(
      (onCleanup) => {
        if (!this.rendererService.contextLost()) return;
        this.logging.warn('graphics context lost', 'ContextLossNoticeService');

        let timer: ReturnType<typeof setTimeout> | undefined;
        const wait = () => {
          clearTimeout(timer);
          if (this.document.visibilityState !== 'visible') return;
          timer = setTimeout(() => {
            this.document.removeEventListener('visibilitychange', wait);
            void this.reloadPrompt.offer('graphicsLost');
          }, RESTORE_GRACE_MS);
        };
        this.document.addEventListener('visibilitychange', wait);
        wait();
        onCleanup(() => {
          clearTimeout(timer);
          this.document.removeEventListener('visibilitychange', wait);
          this.reloadPrompt.withdraw('graphicsLost');
          this.logging.info(
            'graphics context returned',
            'ContextLossNoticeService'
          );
        });
      },
      { injector: this.injector }
    );
  }
}
