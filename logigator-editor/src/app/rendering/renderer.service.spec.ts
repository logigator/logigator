import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { AbstractRenderer } from 'pixi.js';
import { configureTestBed } from '../../testing/configure-test-bed';
import { RendererService } from './renderer.service';

describe('RendererService', () => {
  let service: RendererService;

  beforeEach(() => {
    configureTestBed();
    service = TestBed.inject(RendererService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts the renderer again after a failed start', async () => {
    vi.spyOn(AbstractRenderer.prototype, 'init').mockRejectedValueOnce(
      new Error('no context')
    );
    await expect(service.acquire()).rejects.toThrow('no context');

    const lease = await service.acquire();
    expect(service.available()).toBe(true);
    lease.release();
  });
});
