import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('requestPersistentStorage', () => {
  let request: () => Promise<void>;
  const persisted = vi.fn();
  const persist = vi.fn();
  const original = Object.getOwnPropertyDescriptor(navigator, 'storage');

  function setStorage(value: unknown): void {
    Object.defineProperty(navigator, 'storage', { configurable: true, value });
  }

  beforeEach(async () => {
    persisted.mockReset().mockResolvedValue(false);
    persist.mockReset().mockResolvedValue(true);
    setStorage({ persisted, persist });
    vi.resetModules();
    ({ requestPersistentStorage: request } =
      await import('./persistent-storage'));
  });

  afterEach(() => {
    if (original) Object.defineProperty(navigator, 'storage', original);
    else delete (navigator as { storage?: unknown }).storage;
  });

  it('asks once per session', async () => {
    await request();
    await request();
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it('does not ask again once granted', async () => {
    persisted.mockResolvedValue(true);
    await request();
    expect(persist).not.toHaveBeenCalled();
  });

  it('survives a refusal and a browser without the API', async () => {
    persist.mockRejectedValue(new Error('denied'));
    await expect(request()).resolves.toBeUndefined();

    setStorage(undefined);
    vi.resetModules();
    const fresh = await import('./persistent-storage');
    await expect(fresh.requestPersistentStorage()).resolves.toBeUndefined();
  });
});
