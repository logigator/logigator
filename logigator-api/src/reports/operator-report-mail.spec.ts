import { describe, expect, it } from 'vitest';
import {
  operatorReportMail,
  type OperatorReport
} from './operator-report-mail';

const PUBLIC_URL = 'https://logigator.test';
const LINK = '0b9f6f63-5d4c-4f5e-9a3e-0d2f0c1b2a3e';
const REPORT_ID = 'a1e0c3f4-1b2c-4d5e-8f90-123456789abc';

type ReaderReport = Extract<OperatorReport, { source: 'reader' }>;

function report(overrides: Partial<ReaderReport> = {}): ReaderReport {
  return {
    reportId: REPORT_ID,
    source: 'reader',
    kind: 'project',
    document: {
      id: 'd0c00000-0000-4000-8000-000000000001',
      link: LINK,
      name: 'Half Adder',
      description: 'Adds two bits.',
      visibility: 'public',
      previewId: null,
      ownerId: 'u5e40000-0000-4000-8000-000000000001',
      hiddenBy: null
    },
    reason: 'spam',
    explanation: 'Advertises a shop.',
    contactEmail: null,
    reporterId: null,
    ...overrides
  };
}

/** Every link to the moderation page the mail holds. */
function reviewLinks(html: string): string[] {
  return [...html.matchAll(/href="([^"]*\/moderation\/[^"]*)"/g)].map(
    (match) => match[1]
  );
}

describe('operatorReportMail', () => {
  it('shows every text somebody wrote as text, in both parts', () => {
    const hostile = report({
      document: {
        ...report().document,
        name: '<img src=x>',
        description: '[click](javascript:alert(1)) <script>x</script>'
      },
      explanation: '"><b>bold</b>',
      contactEmail: 'a"<i>@example.test'
    });

    const mail = operatorReportMail(hostile, PUBLIC_URL);

    for (const raw of [
      '<img src=x>',
      '<script>',
      '<b>bold</b>',
      '<i>',
      'href="javascript'
    ]) {
      expect(mail.html).not.toContain(raw);
    }
    expect(mail.html).toContain('&lt;img src=x&gt;');
    expect(mail.html).toContain('[click](javascript:alert(1))');
    expect(mail.text).toContain(
      '> [click](javascript:alert(1)) <script>x</script>'
    );
    expect(mail.html).toContain('a&quot;&lt;i&gt;@example.test');
    expect(mail.replyTo).toBe('a"<i>@example.test');
  });

  it('links the report once, naming what can be done there', () => {
    const mail = operatorReportMail(report(), PUBLIC_URL);

    expect(reviewLinks(mail.html)).toEqual([
      `${PUBLIC_URL}/en/moderation/${REPORT_ID}`
    ]);
    expect(mail.text).toContain(
      `Review report: ${PUBLIC_URL}/en/moderation/${REPORT_ID}`
    );
    expect(mail.text).toContain('hide the document or dismiss the report');
  });

  it('offers keeping or reversing a hide the machine made', () => {
    const { reportId, kind, document, reason } = report();
    const mail = operatorReportMail(
      {
        reportId,
        kind,
        reason,
        source: 'machine',
        document: { ...document, hiddenBy: 'machine' },
        verdict: {
          certain: true,
          note: 'Threatens a named person.',
          model: 'some/model',
          generationId: 'gen-1'
        }
      },
      PUBLIC_URL
    );

    expect(mail.subject).toBe('Hidden automatically: Half Adder');
    expect(mail.text).toContain('keep it hidden or unhide it');
    expect(mail.text).toContain(`unhide project ${LINK}`);
  });

  it('has no button without a stored report to open', () => {
    const mail = operatorReportMail(
      report({ reportId: undefined }),
      PUBLIC_URL
    );

    expect(reviewLinks(mail.html)).toEqual([]);
    expect(mail.text).toContain(`hide project ${LINK}`);
  });
});
