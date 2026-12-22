import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FakeLockManager,
  installLocks
} from '../../../testing/fake-lock-manager';
import { TabPresenceService } from './tab-presence.service';

describe('TabPresenceService', () => {
  let restoreLocks: () => void;
  const announced: TabPresenceService[] = [];

  function tab(): TabPresenceService {
    const service = new TabPresenceService();
    announced.push(service);
    return service;
  }

  afterEach(() => {
    for (const service of announced.splice(0)) service.withdraw();
    restoreLocks();
  });

  for (const [name, locks] of [
    ['Web Locks', () => new FakeLockManager()],
    ['a BroadcastChannel', () => undefined]
  ] as const) {
    it(`sees another tab only while it is announced, through ${name}`, async () => {
      restoreLocks = installLocks(locks());
      const mine = tab();
      const other = tab();

      expect(await mine.openTabs()).toEqual(new Set([mine.tabId]));

      other.announce();
      expect(await mine.openTabs()).toEqual(new Set([mine.tabId, other.tabId]));

      other.withdraw();
      await vi.waitFor(async () =>
        expect(await mine.openTabs()).toEqual(new Set([mine.tabId]))
      );
    });
  }
});
