import { environment } from './environments/environment';
import { homeVideo, videoEmbedUrl } from './app/pages/home/home-video';
import { TURNSTILE_ORIGIN } from './app/forms/turnstile/turnstile-loader';

/**
 * Report-only until the reports from production are clean; the header name is
 * the one switch to enforcing.
 */
export const CONTENT_SECURITY_POLICY_HEADER =
  'Content-Security-Policy-Report-Only';

/** Where browsers send violation reports, as `report-uri` names it. */
const CSP_REPORT_URL = `${environment.apiUrl}/api/csp-report`;

/** The Reporting API group `report-to` names. */
const CSP_REPORT_GROUP = 'csp';

/**
 * The `Reporting-Endpoints` value that defines the group, for a page served
 * from `origin`: the Reporting API takes an absolute URL only.
 */
export function reportingEndpoints(origin: string): string {
  return `${CSP_REPORT_GROUP}="${new URL(CSP_REPORT_URL, origin).href}"`;
}

/**
 * The script Angular's critical-CSS step adds to every page to switch the
 * deferred stylesheet on. It is written after the render and carries no nonce.
 * Its text is a constant of the `beasties` package, the same on every page but
 * free to change with an update. The Caddyfile's editor policy names the same
 * hash, and the stack's smoke test checks both against the pages served.
 */
const DEFERRED_STYLESHEET_SCRIPT_HASH =
  'sha256-LMY6wYoFV9I4wWzxaq1N/dTpl4iurQktw706UCHK3vM=';

/**
 * Stamps the nonce on the template's own scripts, event replay's contract
 * among them, before the app renders into the document.
 */
export function stampCspNonce(document: Document, nonce: string): void {
  for (const script of document.querySelectorAll('script:not([nonce])')) {
    script.setAttribute('nonce', nonce);
  }
}

/** 128 random bits, base64: a fresh one per response. */
export function createCspNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

/**
 * The site's policy for one rendered page.
 *
 * Reports go to `report-uri`, and to the `report-to` group where the response
 * defines it with {@link reportingEndpoints}: a browser that reads `report-to`
 * ignores `report-uri`, so naming a group the response leaves undefined would
 * silence it.
 *
 * Scripts are the bundle, PostHog's own lazily loaded scripts, Turnstile's on
 * the pages with a challenge, the inline ones the render stamps with `nonce`,
 * and the stylesheet's by its hash. No `'strict-dynamic'`, so the host list
 * stays in force. Styles keep `'unsafe-inline'`: components set `style`
 * attributes at runtime, and a nonce beside it would switch it off.
 */
export function siteContentSecurityPolicy(
  nonce: string,
  { reportTo }: { reportTo: boolean }
): string {
  const posthog = new URL(environment.analytics.posthogHost).origin;
  const video = new URL(videoEmbedUrl(homeVideo('en'))).origin;

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' '${DEFERRED_STYLESHEET_SCRIPT_HASH}' ${posthog} ${TURNSTILE_ORIGIN}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${posthog}`,
    `frame-src ${video} ${TURNSTILE_ORIGIN}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    `report-uri ${CSP_REPORT_URL}`,
    ...(reportTo ? [`report-to ${CSP_REPORT_GROUP}`] : [])
  ].join('; ');
}
