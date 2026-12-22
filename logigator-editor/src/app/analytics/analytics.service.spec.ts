import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import posthog, { type CaptureResult } from 'posthog-js';
import { of } from 'rxjs';
import { MetaApiService } from '../api/services/meta-api.service';
import { ConsentService } from '../consent/consent.service';
import { TranslationService } from '../translation/translation.service';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MetaApiService,
          useValue: { get: () => of({ posthogKey: 'key' }) }
        },
        {
          provide: TranslationService,
          useValue: { activeLang: signal('de'), getActiveLang: () => 'de' }
        },
        { provide: ConsentService, useValue: { isGranted: () => true } }
      ]
    });
    vi.spyOn(posthog, 'opt_in_capturing').mockReturnValue();
  });

  afterEach(() => vi.restoreAllMocks());

  it('names its own app on an event, whatever the shared store holds', async () => {
    const init = vi.spyOn(posthog, 'init').mockReturnValue(posthog);
    TestBed.inject(AnalyticsService).init();
    TestBed.tick();
    await vi.waitFor(() => expect(init).toHaveBeenCalled());

    const beforeSend = init.mock.calls[0][1]!.before_send as (
      event: CaptureResult
    ) => CaptureResult;
    const sent = beforeSend({
      uuid: '1',
      event: '$pageview',
      properties: { app: 'website', $browser: 'Safari' }
    });

    expect(sent.properties).toEqual({ app: 'editor-v2', $browser: 'Safari' });
  });
});
