import {
  effect,
  inject,
  Injectable,
  InjectionToken,
  Injector,
  runInInjectionContext,
  untracked
} from '@angular/core';
import type { CaptureResult, PostHog } from 'posthog-js';
import { firstValueFrom } from 'rxjs';
import { MetaApiService } from '../api/services/meta-api.service';
import { TranslationService } from '../translation/translation.service';
import { ConsentService } from '../consent/consent.service';
import { environment } from '../../environments/environment';
import { LoggingService } from '../logging/logging.service';
import { sanitizeProperties } from './analytics.mapping';

/**
 * Event sources {@link AnalyticsService.init} wires up, each run in the root
 * injection context. Provided by the app rather than imported here, so the
 * sink — which leaf services such as toasts import — never pulls in what the
 * sources watch.
 */
export const ANALYTICS_SOURCES = new InjectionToken<readonly (() => void)[]>(
  'ANALYTICS_SOURCES'
);

/**
 * Distinguishes this app from the other surfaces sharing the PostHog project,
 * whose `$pageview`/`$autocapture` events are otherwise identical. Kept in sync
 * with the website's `APP_ID`.
 */
const APP_ID = 'editor-v2';

/**
 * Names this app on an event as it is sent. A super property would not do: the
 * website registers into the same store, so with both open the last one would
 * label both.
 */
function stampApp(event: CaptureResult | null): CaptureResult | null {
  if (event) event.properties = { ...event.properties, app: APP_ID };
  return event;
}

/** Ceiling on the {@link AnalyticsService.captureWhenReady} queue, so a session
 * that never answers the consent prompt cannot grow it without bound. */
const MAX_DEFERRED_EVENTS = 20;

/**
 * Vendor-neutral product-analytics sink over `posthog-js`. PostHog is loaded
 * and initialised only once the user grants the `analytics` consent category,
 * so instrumentation may run unconditionally: every entry point is gated on
 * {@link initialized} and drops on the floor before consent, except
 * {@link captureWhenReady}, which holds its event until PostHog is up. The
 * package sits behind a dynamic import, so a session that declines never
 * downloads it.
 *
 * Construction is dependency-free and the language source is resolved lazily
 * in {@link init}, so the many services injecting this sink cannot form a DI
 * cycle with it. The editor's other event sources arrive through
 * {@link ANALYTICS_SOURCES}, so importing the sink never imports them either.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly injector = inject(Injector);

  private initialized = false;

  private posthog: PostHog | null = null;
  /** In-flight (or settled) import, so concurrent consent events share one. */
  private posthogLoad: Promise<PostHog> | null = null;
  /** In-flight (or settled) read of the deployment's key, shared likewise. */
  private posthogKey: Promise<string | null> | null = null;
  /** Resolved in {@link init}, like the language source. */
  private consent: ConsentService | null = null;
  /** Mirrored so {@link registerSuperProperties} can restamp it whenever
   * PostHog becomes available. */
  private uiLanguage: string | null = null;

  /** Events held by {@link captureWhenReady} until PostHog comes up. */
  private readonly deferred: {
    event: string;
    properties?: Record<string, unknown>;
  }[] = [];

  /** Sends an event, dropped silently until PostHog is initialised on consent.
   * Never throws: some sources run inside a critical user gesture, and a
   * failing third-party `capture` must not break the operation. */
  public capture(event: string, properties?: Record<string, unknown>): void {
    if (!this.initialized) return;
    try {
      this.posthog?.capture(
        event,
        properties && sanitizeProperties(properties)
      );
    } catch {
      // Analytics must never break the operation that emitted the event.
    }
  }

  /**
   * Sends an event that happens too early to have been consented to, holding it
   * until PostHog is initialised instead of dropping it on the floor. A startup
   * fact — which browser the session runs — is reportable no other way: the
   * consent answer and the package import both land after it.
   */
  public captureWhenReady(
    event: string,
    properties?: Record<string, unknown>
  ): void {
    if (this.initialized) {
      this.capture(event, properties);
      return;
    }
    if (this.deferred.length < MAX_DEFERRED_EVENTS) {
      this.deferred.push({ event, properties });
    }
  }

  /** Reports an uncaught error as a native `$exception` event. Gated and
   * guarded like {@link capture}, and never throws — it runs inside the global
   * error handler.
   *
   * `properties` carries the machine-readable cause for a fault whose `Error`
   * message is a translated, user-facing string. Riding the event rather than
   * the message leaves issue grouping (exception type plus stack) intact. */
  public captureError(
    error: unknown,
    correlationId?: string,
    properties?: Record<string, unknown>
  ): void {
    if (!this.initialized) return;
    try {
      const eventProperties = {
        ...(properties ? sanitizeProperties(properties) : {}),
        ...(correlationId ? { correlation_id: correlationId } : {})
      };
      this.posthog?.captureException(
        error,
        Object.keys(eventProperties).length > 0 ? eventProperties : undefined
      );
    } catch {
      // Analytics must never re-enter the error handler.
    }
  }

  /** Wires the consent gate and the observable event sources. Called once at
   * app startup. */
  public init(): void {
    this.watchLanguage(this.injector.get(TranslationService));
    this.wireConsent(this.injector.get(ConsentService));
    for (const wire of this.injector.get(ANALYTICS_SOURCES, [])) {
      runInInjectionContext(this.injector, wire);
    }
  }

  /**
   * Gates PostHog on the `analytics` consent category: initialised once on the
   * first grant, toggled opt-in/opt-out afterwards.
   */
  private wireConsent(consent: ConsentService): void {
    this.consent = consent;
    effect(
      () => {
        const granted = consent.isGranted('analytics');
        // PostHog's own calls run inside; nothing they read is a dependency.
        untracked(() => this.syncConsent(granted));
      },
      { injector: this.injector }
    );
  }

  private syncConsent(granted: boolean): void {
    if (granted && !this.initialized) {
      // The import failure is handled inside; what is left is PostHog's own
      // `init`/`opt_in_capturing`, third-party code whose failure costs the
      // session nothing but analytics. Logged rather than left floating: a
      // rejection here would open the bug-report dialog on page load, over a
      // sink the rest of this class already refuses to let break anything.
      this.initPosthog().catch((err: unknown) =>
        this.injector.get(LoggingService, null)?.error(err, 'AnalyticsService')
      );
    } else if (this.initialized) {
      if (granted) {
        // Before opt-in, which synchronously emits `$opt_in` and the
        // session's `$pageview` — the only event a bounced session produces.
        this.registerSuperProperties();
        this.posthog?.opt_in_capturing();
      } else this.posthog?.opt_out_capturing();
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
    const key = await this.resolvePosthogKey();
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
      autocapture: false,
      // `GlobalErrorHandler` decides what is reported, under an id of its own.
      capture_exceptions: false,
      before_send: stampApp,
      // HTTPS-only identity cookie.
      secure_cookie: true,
      // No feature flags / experiments are used, so skip the /flags request.
      advanced_disable_feature_flags: true,
      // Core Web Vitals for the (heavy) editor load
      capture_performance: true,
      session_recording: {
        captureCanvas: { canvasQuality: '0.3' },
        canvasCapture: { resolutionScale: 0.75 }
      }
    });
    this.initialized = true;
    this.syncConsent(!!this.consent?.isGranted('analytics'));
    this.flushDeferred();
  }

  /**
   * Replays what {@link captureWhenReady} held. Runs after
   * {@link syncConsent}, so the super properties are stamped first and a
   * consent withdrawn while the import was in flight has already opted out —
   * which is what drops the queue for a session that declines.
   */
  private flushDeferred(): void {
    for (const { event, properties } of this.deferred.splice(0)) {
      this.capture(event, properties);
    }
  }

  /**
   * Stamps the active UI language on every event, so language is a breakdown on
   * any event rather than a funnel over the one-off `setting_changed`.
   * PostHog's `$browser_language` cannot stand in: the app resolves its language
   * from the persisted setting, falling back to `en`, never from the browser.
   *
   * Re-run on each language change and each consent grant, since the package
   * import can land long after startup.
   */
  private registerSuperProperties(): void {
    if (!this.initialized || !this.uiLanguage) return;
    try {
      this.posthog?.register({ ui_language: this.uiLanguage });
    } catch {
      // Analytics must never break the surrounding operation.
    }
  }

  private watchLanguage(translation: TranslationService): void {
    // Seeded synchronously: the effect's first run is only scheduled, and
    // PostHog may already be initialising by then.
    this.uiLanguage = translation.getActiveLang();
    effect(
      () => {
        // `activeLang` fires before the bundle resolves, which is what this
        // wants: the id, not the translations.
        this.uiLanguage = translation.activeLang();
        this.registerSuperProperties();
      },
      { injector: this.injector }
    );
  }

  /**
   * The deployment's PostHog key from `GET /api/meta`, asked once. The API
   * service is looked up here rather than injected, so constructing this sink
   * stays dependency-free. An unreachable API reads as no key and is asked
   * again on the next grant: the editor works offline, analytics need not.
   */
  private resolvePosthogKey(): Promise<string | null> {
    this.posthogKey ??= firstValueFrom(
      this.injector.get(MetaApiService).get()
    ).then(
      (meta) => meta.posthogKey,
      () => {
        this.posthogKey = null;
        return null;
      }
    );
    return this.posthogKey;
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
