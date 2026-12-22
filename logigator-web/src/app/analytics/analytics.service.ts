import {
  effect,
  inject,
  Injectable,
  Injector,
  PLATFORM_ID,
  untracked
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { CaptureResult, PostHog } from 'posthog-js';
import { ConsentService } from '../consent/consent.service';
import { DeploymentService } from '../api/deployment.service';
import { environment } from '../../environments/environment';
import { TranslationService } from '../translation/translation.service';

/**
 * Distinguishes this surface from the editor sharing the PostHog project,
 * whose `$pageview` and `$autocapture` events are otherwise identical. Kept in
 * sync with the editor's `APP_ID`.
 */
const APP_ID = 'website';

/**
 * Names this app on an event as it is sent. A super property would not do: the
 * editor registers into the same store, so with both open the last one would
 * label both.
 */
function stampApp(event: CaptureResult | null): CaptureResult | null {
  if (event) event.properties = { ...event.properties, app: APP_ID };
  return event;
}

/**
 * Vendor-neutral product-analytics sink over `posthog-js`, mirroring the
 * editor's. PostHog is loaded and initialised only once the visitor grants the
 * `analytics` consent category, so instrumentation may run unconditionally:
 * every capture is gated on {@link initialized} and drops on the floor before
 * consent. The package sits behind a dynamic import, so a session that declines
 * never downloads it, and a server render never reaches the import at all —
 * only a consent event starts it.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly translation = inject(TranslationService);
  private readonly consent = inject(ConsentService);
  private readonly deployment = inject(DeploymentService);
  private readonly injector = inject(Injector);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private initialized = false;
  private posthog: PostHog | null = null;
  /**
   * Seeded synchronously, then kept current by the effect below: the effect's
   * first run is only scheduled, and PostHog may already be initialising.
   */
  private uiLanguage = this.translation.getActiveLang();
  /** In-flight (or settled) import, so concurrent consent events share one. */
  private posthogLoad: Promise<PostHog> | null = null;

  constructor() {
    // The language is a segment of every URL and the document can switch to
    // another one in place, so the super property follows it. `activeLang`
    // fires before the table resolves, which is what this wants: the id, not
    // the translations.
    effect(() => {
      this.uiLanguage = this.translation.activeLang();
      this.registerLanguage();
    });
  }

  /** Sends an event, dropped silently until PostHog is initialised on consent.
   * Never throws: a failing third-party `capture` must not break the operation
   * that emitted the event. */
  public capture(event: string, properties?: Record<string, unknown>): void {
    if (!this.initialized) return;
    try {
      this.posthog?.capture(event, properties);
    } catch {
      // Analytics must never break the operation that emitted the event.
    }
  }

  /** Wires the consent gate. Called once at app startup. */
  public init(): void {
    if (!this.isBrowser) return;
    this.wireConsent();
  }

  /**
   * Gates PostHog on the `analytics` consent category: initialised once on the
   * first grant, toggled opt-in/opt-out afterwards.
   */
  private wireConsent(): void {
    effect(
      () => {
        const granted = this.consent.isGranted('analytics');
        // PostHog's own calls run inside; nothing they read is a dependency.
        untracked(() => this.syncConsent(granted));
      },
      { injector: this.injector }
    );
  }

  private syncConsent(granted: boolean): void {
    if (granted && !this.initialized) {
      void this.initPosthog();
    } else if (this.initialized) {
      if (granted) this.posthog?.opt_in_capturing();
      else this.posthog?.opt_out_capturing();
    }
  }

  /**
   * Downloads and initialises PostHog on the first grant, under the key the
   * deployment reports; a deployment without one never downloads it. Re-runs
   * {@link syncConsent} afterwards because consent can be withdrawn while the
   * import is in flight; {@link initialized} is set by then, so that pass takes
   * the opt-in/opt-out branch instead of initialising twice.
   */
  private async initPosthog(): Promise<void> {
    await this.deployment.resolve();
    const key = this.deployment.posthogKey();
    if (!key) return;
    let posthog: PostHog;
    try {
      posthog = await this.loadPosthog();
    } catch {
      // Offline, or the chunk failed. A later consent event retries.
      return;
    }
    if (this.initialized) return;
    posthog.init(key, {
      api_host: environment.analytics.posthogHost,
      ui_host: environment.analytics.posthogUiHost,
      person_profiles: 'identified_only',
      // HTTPS-only identity cookie.
      secure_cookie: true,
      // No feature flags / experiments are used, so skip the /flags request.
      advanced_disable_feature_flags: true,
      // Core Web Vitals, which is what a content site is judged on.
      capture_performance: true,
      before_send: stampApp,
      loaded: () => this.registerSuperProperties(posthog)
    });
    this.initialized = true;
    this.syncConsent(this.consent.isGranted('analytics'));
  }

  /**
   * Stamps the page's language on every event, so language is a breakdown on
   * any event. PostHog's `$browser_language` cannot stand in: the language is the
   * URL's first segment, negotiated per document.
   *
   * Registered from `loaded` rather than after `init` returns, because the
   * session's `$pageview` is captured from a timeout PostHog schedules in that
   * same callback — and for a visitor who reads one page and leaves, it is the
   * only event there is.
   */
  private registerSuperProperties(instance: PostHog): void {
    try {
      instance.register({ ui_language: this.uiLanguage });
    } catch {
      // Analytics must never break the surrounding operation.
    }
  }

  /** Restamps the language on a document that has switched to another one. */
  private registerLanguage(): void {
    if (!this.initialized) return;
    try {
      this.posthog?.register({ ui_language: this.uiLanguage });
    } catch {
      // Analytics must never break the surrounding operation.
    }
  }

  /** Imports `posthog-js` once, sharing the promise across concurrent calls. */
  private loadPosthog(): Promise<PostHog> {
    this.posthogLoad ??= import('posthog-js').then((module) => {
      this.posthog = module.default;
      return module.default;
    });
    return this.posthogLoad.catch((err: unknown) => {
      // Let a later consent event start a fresh attempt.
      this.posthogLoad = null;
      throw err;
    });
  }
}
