import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Assets, BitmapFont, Cache } from 'pixi.js';
import { configureTestBed } from '../../testing/configure-test-bed';
import { ToastService } from '../logging/toast.service';
import { AssetsService } from './assets.service';

describe('AssetsService', () => {
  let service: AssetsService;
  let install: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    configureTestBed();
    vi.spyOn(Cache, 'has').mockReturnValue(false);
    install = vi.spyOn(BitmapFont, 'install').mockReturnValue(undefined!);
    service = TestBed.inject(AssetsService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('bakes every atlas and warns when a font fails to load', async () => {
    const warn = vi.spyOn(TestBed.inject(ToastService), 'warn');
    vi.spyOn(Assets, 'load')
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValue({});

    await service.init();

    expect(install).toHaveBeenCalledTimes(3);
    expect(warn).toHaveBeenCalledOnce();
  });

  it('bakes no atlas while another font is still loading', async () => {
    let finishLast!: () => void;
    vi.spyOn(Assets, 'load')
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({})
      .mockReturnValueOnce(
        new Promise((resolve) => (finishLast = () => resolve({})))
      );

    const init = service.init();
    await new Promise((resolve) => setTimeout(resolve));
    expect(install).not.toHaveBeenCalled();

    finishLast();
    await init;
    expect(install).toHaveBeenCalledTimes(3);
  });
});
