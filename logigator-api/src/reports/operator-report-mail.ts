import type {
  DocumentReportReason,
  DocumentVisibility,
  ModerationAction
} from '@logigator/contract';
import { MAIL_STRINGS } from '../mail/mail-strings';
import {
  escapeHtml,
  mailButton,
  mailHeading,
  mailLabel,
  mailLink,
  mailPill,
  mailQuote,
  mailRule,
  mailShell,
  small
} from '../mail/mail-template';
import { PREVIEW_VARIANTS, variantFile } from '../storage/image-variants';
import { assetUrl } from '../storage/storage-layout';
import type { ReportedKind } from './document-reports.service';
import { availableActions } from './report-actions';

/** One stored report and the document it names, as the operator is told. */
export type OperatorReport = {
  reportId: string | undefined;
  kind: ReportedKind;
  document: {
    id: string;
    link: string;
    name: string;
    description: string;
    visibility: DocumentVisibility;
    previewId: string | null;
    ownerId: string;
    hiddenBy: 'moderator' | 'machine' | null;
  };
  reason: DocumentReportReason;
} & (
  | {
      source: 'reader';
      explanation: string;
      contactEmail: string | null;
      reporterId: string | null;
    }
  | {
      source: 'machine';
      verdict: {
        certain: boolean;
        note: string;
        model: string | null;
        generationId: string | null;
      };
    }
);

/** Whether the machine's verdict that opened the report hid the document. */
export function hidAutomatically(report: OperatorReport): boolean {
  return report.source === 'machine' && report.document.hiddenBy === 'machine';
}

/** The preview rung the mail shows, looked up so a renamed rung fails at boot. */
const PREVIEW_FILE = variantFile(PREVIEW_VARIANTS, {
  slot: 'light',
  width: 512,
  format: 'webp'
});

/**
 * The operator's mail about one report, from a reader or the machine alike,
 * in English: the operator is one person, not a reader of the site.
 *
 * What is to be judged comes first and in full (the document's name, preview
 * and description, then the reader's words or the model's note), so the mail
 * alone is enough to decide. Its one button opens the report on the site's
 * moderation page, where a moderator signed in decides; the `db:moderate`
 * commands for the same choices stay at the end, for a shell.
 *
 * Everything in it but the wording is somebody's own text, a reader's, the
 * author's or the model's, so all of it is escaped and none of it is rendered
 * as markdown. A report whose verdict hid the document has a subject of its
 * own, so it cannot pass for an ordinary report.
 */
export function operatorReportMail(
  report: OperatorReport,
  publicUrl: string
): { subject: string; text: string; html: string; replyTo?: string } {
  const { kind, document } = report;
  const hidden = hidAutomatically(report);
  const site = `${publicUrl}/en`;
  const page = `${site}/community/${kind}s/${document.link}`;
  const reason = MAIL_STRINGS.en.hiddenReasons[report.reason];
  const [status, subject] = hidden
    ? ['Hidden automatically', `Hidden automatically: ${document.name}`]
    : report.source === 'machine'
      ? [
          'Flagged by the text check',
          `Document report (${report.reason}, machine): ${document.name}`
        ]
      : [
          'Reported by a reader',
          `Document report (${report.reason}): ${document.name}`
        ];
  const facts = [
    kind === 'project' ? 'Project' : 'Component',
    document.visibility,
    reason
  ].join(' · ');
  const description = document.description.trim() || 'No description.';
  const explanation =
    report.source === 'machine'
      ? { label: 'Note from the text check', text: report.verdict.note }
      : { label: 'Reader’s explanation', text: report.explanation };
  const verdictFacts =
    report.source === 'machine'
      ? [
          `Certain: ${report.verdict.certain ? 'yes' : 'no'}`,
          `Model: ${report.verdict.model ?? 'unknown'}`,
          `Generation: ${report.verdict.generationId ?? 'unknown'}`
        ].join(' · ')
      : null;
  // Undefined for the machine's report, which has no reader to contact.
  const contact = report.source === 'reader' ? report.contactEmail : undefined;
  const contactAfter = '. Replying to this mail answers them.';
  const noContact = 'The reader left no contact address.';
  const actions = availableActions(report.source, document);
  const review = report.reportId
    ? `${site}/moderation/${report.reportId}`
    : null;
  const choices = `There you can ${actions
    .map((action) => CHOICES[action](document.hiddenBy))
    .join(' or ')}.`;
  const ids = `Report ${report.reportId ?? 'unknown'} · ${kind} ${document.id} · owner ${document.ownerId}`;
  const commands = shellCommands(report, actions).join('\n');
  const preview = document.previewId
    ? publicUrl + assetUrl('preview', document.previewId, PREVIEW_FILE)
    : null;
  const line = (html: string) =>
    `<p class="lg-muted" style="${small}">${html}</p>`;

  const html = mailShell({
    locale: 'en',
    title: status,
    preheader: `${status}: ${document.name} (${reason})`,
    site,
    publicUrl,
    card: `<p style="margin:0 0 16px 0">${mailPill(status, hidden ? 'error' : 'warn')}</p>
${mailHeading(document.name, 4)}
<p class="lg-muted" style="${small};margin-bottom:20px">${escapeHtml(facts)}</p>
${
  preview
    ? `<a href="${escapeHtml(page)}"><img src="${escapeHtml(preview)}" alt="${escapeHtml(`Preview of ${document.name}`)}" width="256" style="display:block;width:256px;max-width:100%;height:auto;margin:0 0 20px 0;border-radius:8px"></a>`
    : ''
}
${mailLabel('Description')}
${mailQuote(description, 20)}
${mailLabel(explanation.label)}
${mailQuote(explanation.text)}
${verdictFacts ? line(escapeHtml(verdictFacts)) : ''}
${
  contact === undefined
    ? ''
    : line(
        contact
          ? `Contact: ${mailLink(`mailto:${contact}`, contact)}${escapeHtml(contactAfter)}`
          : noContact
      )
}
<div style="height:16px;line-height:16px">&nbsp;</div>
${review ? `${mailButton(review, 'Review report')}\n<p class="lg-muted" style="${small};margin:-16px 0 16px 0">${escapeHtml(choices)}</p>` : ''}
<p style="${small}">${mailLink(page, 'Open the document')}${
      document.hiddenBy
        ? `<span class="lg-muted"> · while hidden, it opens for its owner only</span>`
        : ''
    }</p>
${mailRule(`<p class="lg-muted" style="${small};margin-bottom:8px">${escapeHtml(ids)}</p>
<pre class="lg-muted" style="margin:0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;line-height:18px;white-space:pre-wrap;word-break:break-all">${escapeHtml(commands)}</pre>`)}`
  });

  const text = [
    `${status}: ${document.name}`,
    facts,
    `Page: ${page}`,
    `Description:\n${quoteText(description)}`,
    `${explanation.label}:\n${quoteText(explanation.text)}`,
    verdictFacts ?? '',
    contact === undefined
      ? ''
      : contact
        ? `Contact: ${contact}${contactAfter}`
        : noContact,
    review ? `Review report: ${review}\n${choices}` : '',
    ids,
    commands
  ]
    .filter((part) => part !== '')
    .join('\n\n');

  return { subject, text, html, ...(contact ? { replyTo: contact } : {}) };
}

/** Each action as the mail's summary line words it. */
const CHOICES: Record<
  ModerationAction,
  (hiddenBy: OperatorReport['document']['hiddenBy']) => string
> = {
  hide: (hiddenBy) =>
    hiddenBy === 'machine' ? 'keep it hidden' : 'hide the document',
  unhide: () => 'unhide it',
  dismiss: () => 'dismiss the report'
};

/** The `db:moderate` commands for the actions open on the report. */
function shellCommands(
  report: OperatorReport,
  actions: ModerationAction[]
): string[] {
  const { kind, document } = report;
  const command = 'yarn workspace logigator-api run db:moderate';
  return actions.flatMap((action) => {
    switch (action) {
      case 'hide':
        return [
          document.hiddenBy === 'machine'
            ? 'To confirm the hide, with a reason shown to the owner:'
            : 'To hide it:',
          `  ${command} hide ${kind} ${document.link} --reason "…"`
        ];
      case 'unhide':
        return [
          'To reverse the hide:',
          `  ${command} unhide ${kind} ${document.link}`
        ];
      case 'dismiss':
        return report.reportId
          ? [
              'To close the report without hiding:',
              `  ${command} resolve ${report.reportId} --note "…"`
            ]
          : [];
    }
  });
}

function quoteText(text: string): string {
  return text
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n');
}
