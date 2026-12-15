import type { Locale } from '../common/locale';
import { MAIL_STRINGS } from './mail-strings';

/** A rendered mail, both parts. */
export interface RenderedMail {
  subject: string;
  html: string;
  text: string;
}

export type MailKind = keyof (typeof MAIL_STRINGS)['en']['mails'];

export interface MailParams {
  username: string;
  /** The absolute URL the mail asks the recipient to open. */
  link: string;
  /** How long {@link link} works, stated in the footnote. */
  linkLifetimeMinutes: number;
  /** Site root, for the logo and the footer links. */
  publicUrl: string;
  /**
   * What the wording's other placeholders stand for, `{name}` and `{reason}`
   * of the moderation mails. Plain text, escaped where it lands like the
   * username: a document's name is its author's and a reason a moderator's.
   */
  values?: Record<string, string>;
}

/**
 * The site's `--lg-*` theme values, light and dark. A mail cannot read the
 * site's stylesheet, so the colors are copied by value from
 * `logigator-ui/styles/theme.css`.
 */
const LIGHT = {
  bar: '#27ae60', // primary-400, the site's top bar in both schemes
  page: '#f1f5f9', // surface-100
  card: '#ffffff', // content
  border: '#e2e8f0', // surface-200
  heading: '#1e293b', // text-hover
  text: '#334155', // text
  muted: '#64748b', // muted
  button: '#209150', // primary
  buttonText: '#ffffff', // primary-contrast
  quote: '#f8fafc', // surface-50
  error: '#dc2626',
  errorSurface: '#fef2f2',
  errorBorder: '#fca5a5',
  warn: '#a16207', // warn-text
  warnSurface: '#fefce8',
  warnBorder: '#fde047'
} as const;

const DARK = {
  page: '#09090b', // surface-950
  card: '#18181b', // content
  border: '#3f3f46', // border
  heading: '#ffffff',
  text: '#e4e4e7', // surface-200
  muted: '#a1a1aa', // muted
  button: '#27ae60', // primary
  buttonText: '#18181b', // primary-contrast
  quote: '#09090b', // surface-950
  // The theme mixes these over the card with color-mix(), which no mail
  // client knows; these are the mixes, worked out over `card`.
  error: '#ef4444',
  errorSurface: '#3a1f21',
  errorBorder: '#65282a',
  warn: '#f0bd0d',
  warnSurface: '#3a3118',
  warnBorder: '#665316'
} as const;

const FONT =
  "Roboto,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

/** A paragraph of the card's running text. */
const paragraph = `margin:0 0 16px 0;font-size:16px;line-height:24px;color:${LIGHT.text}`;

/** The card's fine print. */
export const small = `margin:0;font-size:14px;line-height:20px;color:${LIGHT.muted}`;

/** Escapes text interpolated into the HTML part, all of it somebody's own. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Replaces each `{name}` in a string with its value. */
function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? values[name] : match
  );
}

/** "1 hour", "90 Minuten": whole hours when the lifetime is one. */
function formatLifetime(minutes: number, locale: Locale): string {
  const inHours = minutes % 60 === 0;
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: inHours ? 'hour' : 'minute',
    unitDisplay: 'long'
  }).format(inHours ? minutes / 60 : minutes);
}

/**
 * Renders one of the API's mails in the recipient's language, shaped like the
 * site: its green bar with the wordmark, then one card on a slate page.
 *
 * Both parts are produced, because a mail with no text alternative is a
 * deliverability problem. The markup is tables with inline styles, which is
 * what mail clients render predictably. The logo is a PNG under the site's
 * `public/`, since several clients render no SVG and a mail keeps its URL for
 * as long as it sits in an inbox; `/assets/logo.png` is also the address every
 * older Logigator mail names.
 */
export function renderMail(
  kind: MailKind,
  locale: Locale,
  params: MailParams
): RenderedMail {
  const { common, mails } = MAIL_STRINGS[locale];
  const strings = mails[kind];
  const greeting = fill(common.greeting, { username: params.username });
  const values = params.values ?? {};
  // Filled before escaping, in one pass, so a value is never read for
  // placeholders of its own.
  const body = strings.body.map((text) => fill(text, values));
  const footnote = fill(strings.footnote, {
    ...values,
    duration: formatLifetime(params.linkLifetimeMinutes, locale)
  });
  const site = `${params.publicUrl}/${locale}`;

  const html = mailShell({
    locale,
    title: strings.subject,
    preheader: body[0],
    site,
    publicUrl: params.publicUrl,
    card: `${mailHeading(strings.heading)}
<p class="lg-text" style="${paragraph}">${escapeHtml(greeting)}</p>
${body.map((text) => `<p class="lg-text" style="${paragraph}">${escapeHtml(text)}</p>`).join('\n')}
${mailButton(params.link, strings.button)}
<p class="lg-muted" style="${small};margin-bottom:4px">${escapeHtml(common.fallback)}</p>
<p style="${small};word-break:break-all">${mailLink(params.link, params.link)}</p>
${mailRule(`<p class="lg-muted" style="${small}">${escapeHtml(footnote)}</p>`)}`,
    footer: `<a href="${escapeHtml(site)}/imprint" style="color:${LIGHT.muted};text-decoration:underline">${escapeHtml(common.imprint)}</a>
&nbsp;&middot;&nbsp;
<a href="${escapeHtml(site)}/privacy-policy" style="color:${LIGHT.muted};text-decoration:underline">${escapeHtml(common.privacyPolicy)}</a>`
  });

  const text = [
    strings.heading,
    greeting,
    ...body,
    `${strings.button}: ${params.link}`,
    footnote,
    `${common.imprint}: ${site}/imprint\n${common.privacyPolicy}: ${site}/privacy-policy`
  ].join('\n\n');

  return { subject: strings.subject, html, text };
}

/** The card's heading. */
export function mailHeading(text: string, marginBottom = 20): string {
  return `<h1 class="lg-heading" style="margin:0 0 ${marginBottom}px 0;font-size:22px;line-height:30px;font-weight:500;color:${LIGHT.heading}">${escapeHtml(text)}</h1>`;
}

/**
 * A link in the primary colour. The href is escaped for the attribute it
 * lands in, not URI-encoded: a caller's token is encoded already, and
 * encoding it again turns its `%2F` into `%252F`.
 */
export function mailLink(href: string, label: string): string {
  return `<a class="lg-link" href="${escapeHtml(href)}" style="color:${LIGHT.button}">${escapeHtml(label)}</a>`;
}

/** The card's last section, under a rule; `html` is escaped by the caller. */
export function mailRule(html: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px">
<tr><td class="lg-rule" style="border-top:1px solid ${LIGHT.border};padding-top:20px">
${html}
</td></tr>
</table>`;
}

/** A small capitalised caption over a block. */
export function mailLabel(text: string): string {
  return `<p class="lg-muted" style="margin:0 0 6px 0;font-size:12px;line-height:16px;font-weight:500;letter-spacing:0.06em;text-transform:uppercase;color:${LIGHT.muted}">${escapeHtml(text)}</p>`;
}

/** Somebody's own text in a box, line breaks kept and nothing rendered. */
export function mailQuote(text: string, marginBottom = 8): string {
  return `<div class="lg-quote lg-text" style="margin:0 0 ${marginBottom}px 0;padding:12px 16px;background:${LIGHT.quote};border:1px solid ${LIGHT.border};border-radius:8px;font-size:15px;line-height:22px;color:${LIGHT.text};white-space:pre-wrap;word-break:break-word">${escapeHtml(text)}</div>`;
}

/** A status label, red for `error` and amber for `warn`. */
export function mailPill(text: string, tone: 'error' | 'warn'): string {
  const colors =
    tone === 'error'
      ? `background:${LIGHT.errorSurface};border:1px solid ${LIGHT.errorBorder};color:${LIGHT.error}`
      : `background:${LIGHT.warnSurface};border:1px solid ${LIGHT.warnBorder};color:${LIGHT.warn}`;
  return `<span class="lg-${tone}" style="${colors};display:inline-block;padding:2px 10px;border-radius:999px;font-size:13px;line-height:20px;font-weight:500">${escapeHtml(text)}</span>`;
}

/** A button, as a table cell so that Outlook paints its background. */
export function mailButton(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px 0">
<tr><td class="lg-button" style="background:${LIGHT.button};border-radius:6px">
<a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 20px;font-family:${FONT};font-size:16px;line-height:24px;font-weight:500;color:${LIGHT.buttonText};text-decoration:none;border-radius:6px">${escapeHtml(label)}</a>
</td></tr>
</table>`;
}

/**
 * The page every mail sits on: the site's green bar with the wordmark, one
 * card holding `card`, and `footer` under it. `card` and `footer` are HTML the
 * caller has escaped; `title` and `preheader`, the line a client previews in
 * the inbox, are text.
 *
 * The `<style>` block only adds what an inline style cannot say (dark mode,
 * narrow screens), and a client that drops it still gets the light layout. The
 * `lg-*` classes it styles are the ones the card may use.
 */
export function mailShell(page: {
  locale: string;
  title: string;
  preheader: string;
  /** The site root in the mail's language, which the wordmark links to. */
  site: string;
  publicUrl: string;
  card: string;
  footer?: string;
}): string {
  return `<!DOCTYPE html>
<html lang="${escapeHtml(page.locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(page.title)}</title>
<style>
@media (max-width: 600px) {
  .lg-card-cell { padding: 24px 20px !important; }
}
@media (prefers-color-scheme: dark) {
  .lg-page { background: ${DARK.page} !important; }
  .lg-card { background: ${DARK.card} !important; border-color: ${DARK.border} !important; }
  .lg-heading { color: ${DARK.heading} !important; }
  .lg-text { color: ${DARK.text} !important; }
  .lg-muted, .lg-muted a { color: ${DARK.muted} !important; }
  .lg-rule { border-color: ${DARK.border} !important; }
  .lg-button { background: ${DARK.button} !important; }
  .lg-button a { color: ${DARK.buttonText} !important; }
  .lg-link { color: ${DARK.button} !important; }
  .lg-quote { background: ${DARK.quote} !important; border-color: ${DARK.border} !important; }
  .lg-error { background: ${DARK.errorSurface} !important; border-color: ${DARK.errorBorder} !important; color: ${DARK.error} !important; }
  .lg-warn { background: ${DARK.warnSurface} !important; border-color: ${DARK.warnBorder} !important; color: ${DARK.warn} !important; }
}
</style>
</head>
<body class="lg-page" style="margin:0;padding:0;background:${LIGHT.page};font-family:${FONT}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(page.preheader)}</div>
<table role="presentation" class="lg-page" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${LIGHT.page}">
<tr><td align="center" style="background:${LIGHT.bar};padding:12px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px">
<tr><td>
<a href="${escapeHtml(page.site)}"><img src="${escapeHtml(page.publicUrl)}/assets/logo.png" alt="Logigator" width="145" height="32" style="display:block;border:0;outline:none;width:145px;height:32px"></a>
</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:32px 16px 24px 16px">
<table role="presentation" class="lg-card" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;background:${LIGHT.card};border:1px solid ${LIGHT.border};border-radius:12px;border-collapse:separate">
<tr><td class="lg-card-cell" style="padding:32px;font-family:${FONT}">
${page.card}
</td></tr>
</table>
</td></tr>
${
  page.footer
    ? `<tr><td align="center" style="padding:0 16px 32px 16px">
<p class="lg-muted" style="${small};font-family:${FONT}">
${page.footer}
</p>
</td></tr>
`
    : ''
}</table>
</body>
</html>`;
}
