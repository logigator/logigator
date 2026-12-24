import { DOCUMENT, inject, Injectable } from '@angular/core';
import { SCOPE, STORE_SCREENSHOTS } from '../../service-worker/requests';
import { LoggingService } from '../logging/logging.service';
import { whenIdle } from '../utils/scheduling';

const IDLE_TIMEOUT_MS = 10_000;

/** Registers the worker that keeps the editor usable without a connection. */
@Injectable({ providedIn: 'root' })
export class ServiceWorkerService {
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly logging = inject(LoggingService);

  /**
   * Registers once the page has loaded and is idle, as the worker's first
   * install fetches the parts of the editor this visit did not need.
   */
  async start(): Promise<void> {
    if (!SERVICE_WORKER || !this.window) return;
    const { document, navigator } = this.window;
    // Missing in private windows of some browsers.
    if (!('serviceWorker' in navigator)) return;

    this.window.addEventListener('appinstalled', () =>
      this._storeScreenshots(navigator.serviceWorker)
    );
    if (this.window.matchMedia('(display-mode: standalone)').matches) {
      this._storeScreenshots(navigator.serviceWorker);
    }

    if (document.readyState !== 'complete') {
      await new Promise((resolve) =>
        this.window!.addEventListener('load', resolve, { once: true })
      );
    }
    await whenIdle(IDLE_TIMEOUT_MS);
    try {
      await navigator.serviceWorker.register(`${SCOPE}/sw.js`, {
        scope: SCOPE
      });
    } catch (err) {
      this.logging.warn(err, 'ServiceWorkerService');
    }
  }

  /** An installed editor shows the whole documentation offline. */
  private _storeScreenshots(container: ServiceWorkerContainer): void {
    void container.ready.then(({ active }) =>
      active?.postMessage(STORE_SCREENSHOTS)
    );
  }
}
