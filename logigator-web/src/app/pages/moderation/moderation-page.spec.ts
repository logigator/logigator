import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RETURN_PATH_PARAM } from '@logigator/core';
import type { ModerationAction, ModerationReport } from '@logigator/contract';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { SessionService } from '../../user/session.service';
import { ModerationPage } from './moderation-page';

const REPORT_ID = '0b0c4c6e-5f1a-4c3e-9d2b-7a1f3e2d4c5b';
const REPORT_URL = `/api/moderation/reports/${REPORT_ID}`;
const ACTION_URL = `${REPORT_URL}/action`;

declare global {
  var ngServerMode: boolean | undefined;
}

function report(
  actions: ModerationAction[],
  document: Partial<NonNullable<ModerationReport['document']>> | null = {}
): ModerationReport {
  return {
    id: REPORT_ID,
    createdAt: '2026-12-01T10:00:00.000Z',
    source: 'reader',
    reason: 'spam',
    explanation: 'Links to a shop.',
    contactEmail: null,
    kind: 'project',
    document: document && {
      link: '6f1d2c3b-4a5e-4f60-8b7a-9c8d7e6f5a4b',
      name: 'Adder',
      description: '<b>buy</b> now',
      visibility: 'public',
      hiddenBy: null,
      preview: null,
      ownerLanguage: 'de',
      suggestedReason: 'Werbung',
      ...document
    },
    actions
  };
}

function failure(status: number, code: string) {
  return [
    { code, message: code },
    { status, statusText: code }
  ] as const;
}

describe('ModerationPage', () => {
  let http: HttpTestingController;

  async function render() {
    configureTestBed(
      [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ reportId: REPORT_ID }) }
          }
        }
      ],
      [ModerationPage]
    );
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(ModerationPage);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  type Fixture = Awaited<ReturnType<typeof render>>;

  async function settle(fixture: Fixture) {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  /** Answers the report read and lets the page draw it. */
  async function load(fixture: Fixture, body: ModerationReport) {
    http.expectOne(REPORT_URL).flush(body);
    await settle(fixture);
  }

  /** Which of its states the page is in, from the signals that decide it. */
  function phase(fixture: Fixture) {
    const page = fixture.componentInstance;
    if (page['outcome']()) return 'done';
    return page['ended']() ?? (page['report']() ? 'ready' : 'loading');
  }

  function actionButtons(fixture: Fixture): string[] {
    return [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll(
        '[data-moderation-action]'
      )
    ].map((button) => button.getAttribute('data-moderation-action')!);
  }

  async function click(fixture: Fixture, selector: string) {
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>(selector)!
      .click();
    await settle(fixture);
  }

  async function type(fixture: Fixture, text: string) {
    const textarea: HTMLTextAreaElement =
      fixture.nativeElement.querySelector('textarea');
    textarea.value = text;
    textarea.dispatchEvent(new Event('input'));
    await settle(fixture);
  }

  beforeEach(() => TestBed.resetTestingModule());
  afterEach(() => {
    globalThis.ngServerMode = undefined;
  });

  it('reads the report it is addressed by', async () => {
    const fixture = await render();

    const request = http.expectOne(REPORT_URL);
    expect(request.request.method).toBe('GET');
    request.flush(report(['hide', 'dismiss']));
    await settle(fixture);
  });

  it('requests nothing during a server render', async () => {
    globalThis.ngServerMode = true;
    await render();

    http.expectNone(() => true);
  });

  it('hides with the reason as the moderator edited it', async () => {
    const fixture = await render();
    await load(fixture, report(['hide', 'dismiss']));

    await click(fixture, '[data-moderation-action="hide"]');
    // Prefilled from the suggestion, in the owner's language.
    expect(fixture.nativeElement.querySelector('textarea').value).toBe(
      'Werbung'
    );
    await type(fixture, 'Werbung für einen Shop');
    await click(fixture, '[data-moderation-confirm]');

    const request = http.expectOne(ACTION_URL);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      action: 'hide',
      reason: 'Werbung für einen Shop'
    });
    request.flush({ ownerMailed: true });
    await settle(fixture);
    expect(phase(fixture)).toBe('done');
  });

  it('sends no hide without a reason', async () => {
    const fixture = await render();
    await load(fixture, report(['hide', 'dismiss']));

    await click(fixture, '[data-moderation-action="hide"]');
    await type(fixture, '   ');
    await click(fixture, '[data-moderation-confirm]');

    http.expectNone(ACTION_URL);
  });

  it('offers only the actions the report has open', async () => {
    const fixture = await render();
    await load(fixture, report(['dismiss'], null));

    expect(actionButtons(fixture)).toEqual(['dismiss']);
  });

  it('quotes the description under review as text, not markup', async () => {
    const fixture = await render();
    await load(fixture, report(['hide']));

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('b')).toBeNull();
    expect(
      [...root.querySelectorAll('p')].some(
        (p) => p.textContent === '<b>buy</b> now'
      )
    ).toBe(true);
  });

  it('tells an account that may not moderate so', async () => {
    const fixture = await render();
    http.expectOne(REPORT_URL).flush(...failure(403, 'forbidden'));
    await settle(fixture);

    expect(phase(fixture)).toBe('forbidden');
    expect(actionButtons(fixture)).toEqual([]);
  });

  it('forgets an ended session before sending to sign in', async () => {
    const fixture = await render();
    const session = TestBed.inject(SessionService);
    session.signedIn({ id: 'a', username: 'ada' } as never);
    const router = TestBed.inject(Router);
    const page = `/en/moderation/${REPORT_ID}`;
    vi.spyOn(router, 'url', 'get').mockReturnValue(page);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    http.expectOne(REPORT_URL).flush(...failure(401, 'unauthorized'));
    await settle(fixture);

    // A session still on record would have the sign-in form's guest guard
    // send the visitor straight back here.
    expect(session.user()).toBeNull();
    expect(String(navigate.mock.calls[0]?.[0])).toBe(
      `/en/login?${RETURN_PATH_PARAM}=${encodeURIComponent(page)}`
    );
  });

  it('treats a missing report at load as resolved', async () => {
    const fixture = await render();
    http.expectOne(REPORT_URL).flush(...failure(404, 'not_found'));
    await settle(fixture);

    expect(phase(fixture)).toBe('gone');
    expect(actionButtons(fixture)).toEqual([]);
  });

  it('treats a missing report at submit as resolved', async () => {
    const fixture = await render();
    await load(fixture, report(['unhide', 'dismiss']));

    await click(fixture, '[data-moderation-action="unhide"]');
    await click(fixture, '[data-moderation-confirm]');
    http.expectOne(ACTION_URL).flush(...failure(404, 'not_found'));
    await settle(fixture);

    expect(phase(fixture)).toBe('gone');
    http.expectNone(REPORT_URL);
  });

  it('reloads the report after a conflict and drops an action that closed', async () => {
    const fixture = await render();
    await load(fixture, report(['hide', 'dismiss']));

    await click(fixture, '[data-moderation-action="hide"]');
    await click(fixture, '[data-moderation-confirm]');
    http.expectOne(ACTION_URL).flush(...failure(409, 'conflict'));
    await settle(fixture);

    // Somebody else hid it meanwhile: only an unhide or a dismissal is left.
    await load(
      fixture,
      report(['unhide', 'dismiss'], { hiddenBy: 'moderator' })
    );
    expect(phase(fixture)).toBe('ready');
    expect(fixture.componentInstance['pending']()).toBeNull();
    expect(actionButtons(fixture)).toEqual(['unhide', 'dismiss']);
  });
});
