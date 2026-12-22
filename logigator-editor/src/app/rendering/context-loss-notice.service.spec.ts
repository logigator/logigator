import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { configureTestBed } from '../../testing/configure-test-bed';
import { ReloadPromptService } from '../app-version/reload-prompt.service';
import { ContextLossNoticeService } from './context-loss-notice.service';
import { RendererService } from './renderer.service';

describe('ContextLossNoticeService', () => {
  const contextLost = signal(false);
  const offer = vi.fn(() => Promise.resolve());
  const withdraw = vi.fn();

  function lose(lost: boolean): void {
    contextLost.set(lost);
    TestBed.tick();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    contextLost.set(false);
    configureTestBed([
      { provide: RendererService, useValue: { contextLost } },
      { provide: ReloadPromptService, useValue: { offer, withdraw } }
    ]);
    TestBed.inject(ContextLossNoticeService).start();
    TestBed.tick();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    offer.mockClear();
    withdraw.mockClear();
  });

  it('says nothing about a context that comes straight back', () => {
    lose(true);
    vi.advanceTimersByTime(1000);
    lose(false);
    vi.advanceTimersByTime(60_000);
    expect(offer).not.toHaveBeenCalled();
  });

  it('offers a reload once the context stays away, and takes it back', () => {
    lose(true);
    vi.advanceTimersByTime(60_000);
    expect(offer).toHaveBeenCalledOnce();

    withdraw.mockClear();
    lose(false);
    expect(withdraw).toHaveBeenCalledOnce();
  });

  it('gives a tab the full wait once it is back in view', () => {
    const visibility = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('hidden');
    lose(true);
    vi.advanceTimersByTime(60_000);
    expect(offer).not.toHaveBeenCalled();

    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(1000);
    expect(offer).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60_000);
    expect(offer).toHaveBeenCalledOnce();
  });
});
