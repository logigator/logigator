import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

/** Chromium's event; TypeScript's DOM library does not have it. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

/**
 * Offers to install the editor as an app, in the browsers that let a page ask.
 * The browser announces that once, early, so this has to exist from startup.
 */
@Injectable({ providedIn: 'root' })
export class InstallService {
  private readonly _prompt = signal<BeforeInstallPromptEvent | null>(null);

  /** The browser would show its install dialog now. */
  readonly available = () => this._prompt() !== null;

  constructor() {
    const window = inject(DOCUMENT).defaultView;
    window?.addEventListener('beforeinstallprompt', (event) => {
      // Holds back the banner some browsers show of their own accord.
      event.preventDefault();
      this._prompt.set(event as BeforeInstallPromptEvent);
    });
    window?.addEventListener('appinstalled', () => this._prompt.set(null));
  }

  /** Opens the browser's install dialog. Each announcement allows one. */
  async install(): Promise<void> {
    const prompt = this._prompt();
    this._prompt.set(null);
    await prompt?.prompt();
  }
}
