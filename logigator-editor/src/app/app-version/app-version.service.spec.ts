import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import type { MetaResponse } from '@logigator/contract';
import { configureTestBed } from '../../testing/configure-test-bed';
import { environment } from '../../environments/environment';
import { MetaApiService } from '../api/services/meta-api.service';
import { ToastService } from '../logging/toast.service';
import { WorkModeService } from '../work-mode/work-mode.service';
import { AppVersionService } from './app-version.service';
import { LoadFailuresService } from './load-failures.service';
import { ReloadPromptService } from './reload-prompt.service';

const NEWER = '999.0.0';
const CHUNK_ERROR = new TypeError(
  'Failed to fetch dynamically imported module: /editor/chunk.js'
);

function meta(version: string, commit: string | null = 'abc'): MetaResponse {
  return {
    formatVersion: 1,
    authProviders: ['local'],
    turnstileSiteKey: null,
    posthogKey: null,
    build: { version, commit, date: null }
  };
}

describe('AppVersionService', () => {
  const buildCommit = environment.buildCommit;
  let http: HttpTestingController;
  let offer: ReturnType<typeof vi.fn>;
  let errorWithAction: ReturnType<
    typeof vi.fn<ToastService['errorWithAction']>
  >;

  /** A page load: services start over, the tab's storage stays. */
  function loadPage(): void {
    TestBed.resetTestingModule();
    offer = vi.fn(() => Promise.resolve());
    configureTestBed([
      { provide: ReloadPromptService, useValue: { offer, reload: vi.fn() } }
    ]);
    http = TestBed.inject(HttpTestingController);
    errorWithAction = vi.fn<ToastService['errorWithAction']>();
    vi.spyOn(
      TestBed.inject(ToastService),
      'errorWithAction'
    ).mockImplementation(errorWithAction);
    TestBed.inject(AppVersionService).start();
  }

  function request(): TestRequest {
    return http.expectOne('/api/meta');
  }

  async function answer(response: MetaResponse): Promise<void> {
    request().flush(response);
    await vi.advanceTimersByTimeAsync(0);
  }

  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    environment.buildCommit = 'def';
    loadPage();
  });

  afterEach(() => {
    environment.buildCommit = buildCommit;
    sessionStorage.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('offers a reload when the server runs another version', async () => {
    await answer(meta(NEWER));
    expect(offer).toHaveBeenCalledOnce();
  });

  it('stays quiet on the same version, an unstamped server and no answer', async () => {
    await answer(meta(environment.version));
    expect(offer).not.toHaveBeenCalled();

    loadPage();
    await answer(meta(NEWER, null));
    expect(offer).not.toHaveBeenCalled();

    loadPage();
    request().error(new ProgressEvent('error'));
    await vi.advanceTimersByTimeAsync(0);
    expect(offer).not.toHaveBeenCalled();
  });

  it('stays quiet in an unstamped build', async () => {
    environment.buildCommit = '';
    await answer(meta(NEWER));
    expect(offer).not.toHaveBeenCalled();
  });

  it('does not ask again after a reload that still got the old page', async () => {
    await answer(meta(NEWER));
    loadPage();
    await answer(meta(NEWER));
    expect(offer).not.toHaveBeenCalled();

    loadPage();
    await answer(meta('999.0.1'));
    expect(offer).toHaveBeenCalledOnce();
  });

  it('checks a tab that comes back into view, but not on every switch', async () => {
    await answer(meta(environment.version));
    document.dispatchEvent(new Event('visibilitychange'));
    http.expectNone('/api/meta');

    await vi.advanceTimersByTimeAsync(60 * 60_000);
    document.dispatchEvent(new Event('visibilitychange'));
    await answer(meta(NEWER));
    expect(offer).toHaveBeenCalledOnce();
  });

  it('holds the offer back while a simulation runs', async () => {
    const workMode = TestBed.inject(WorkModeService);
    workMode.setSimulationMode(true);
    await answer(meta(NEWER));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(offer).not.toHaveBeenCalled();

    workMode.setSimulationMode(false);
    await vi.advanceTimersByTimeAsync(5000);
    expect(offer).toHaveBeenCalledOnce();
  });

  it('holds the offer back while a pointer is pressed', async () => {
    document.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7 }));
    await answer(meta(NEWER));
    await vi.advanceTimersByTimeAsync(5000);
    expect(offer).not.toHaveBeenCalled();

    document.dispatchEvent(new PointerEvent('pointerup', { pointerId: 7 }));
    await vi.advanceTimersByTimeAsync(5000);
    expect(offer).toHaveBeenCalledOnce();
  });

  it('answers a missing chunk with the offer when there is a new version', async () => {
    await answer(meta(environment.version));
    expect(
      TestBed.inject(LoadFailuresService).report(CHUNK_ERROR, 'Spec')
    ).toBe(true);
    await answer(meta(NEWER));

    expect(offer).toHaveBeenCalledOnce();
    expect(errorWithAction).not.toHaveBeenCalled();
  });

  it('leaves a missing chunk to an offer that is already open', async () => {
    offer.mockReturnValue(new Promise(() => undefined));
    await answer(meta(NEWER));
    TestBed.inject(LoadFailuresService).report(CHUNK_ERROR, 'Spec');
    await answer(meta(NEWER));

    expect(offer).toHaveBeenCalledOnce();
    expect(errorWithAction).not.toHaveBeenCalled();
  });

  it('reports a missing chunk when the version is current or was put off', async () => {
    await answer(meta(environment.version));
    const failures = TestBed.inject(LoadFailuresService);
    failures.report(CHUNK_ERROR, 'Spec');
    await answer(meta(environment.version));
    expect(errorWithAction).toHaveBeenCalledTimes(1);

    failures.report(CHUNK_ERROR, 'Spec');
    await answer(meta(NEWER));
    failures.report(CHUNK_ERROR, 'Spec');
    await answer(meta(NEWER));
    expect(offer).toHaveBeenCalledOnce();
    expect(errorWithAction).toHaveBeenCalledTimes(2);
  });

  it('shares its startup request with whoever else asks', async () => {
    const shared = TestBed.inject(MetaApiService).getShared();
    await answer(meta(environment.version));
    await expect(shared).resolves.toMatchObject({
      build: { version: environment.version }
    });
  });
});

describe('LoadFailuresService', () => {
  it('takes chunk failures of every engine and leaves other errors alone', () => {
    const failures = new LoadFailuresService();
    for (const message of [
      'Failed to fetch dynamically imported module: https://x/chunk.js',
      'error loading dynamically imported module: https://x/chunk.js',
      'Importing a module script failed.'
    ]) {
      expect(failures.report(new TypeError(message), 'Spec')).toBe(true);
    }
    expect(failures.report(new Error('No WebGL'), 'Spec')).toBe(false);
  });
});
