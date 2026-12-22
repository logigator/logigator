import { Injectable } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';

const LOCK_PREFIX = 'logigator.tab.';
const CHANNEL = 'logigator.tabs';
/** How long the fallback waits for other tabs to answer. */
const ANSWER_TIMEOUT_MS = 500;

type PresenceMessage = { kind: 'ask' } | { kind: 'here'; tabId: string };

/**
 * Tells which editor tabs are still open. A tab that holds something others
 * must not touch announces itself with a Web Lock, which the browser releases
 * however the tab ends, a crash included. Web Locks need a secure context, so
 * without them the tabs ask each other over a `BroadcastChannel`.
 */
@Injectable({ providedIn: 'root' })
export class TabPresenceService {
  readonly tabId = uuidv4();

  private _release: (() => void) | null = null;

  /**
   * Announces this tab. Idempotent. Only for as long as it is needed: a held
   * lock and an open channel both keep a page out of the back/forward cache.
   */
  announce(): void {
    if (this._release) return;
    if (navigator.locks) {
      const held = new Promise<void>((resolve) => (this._release = resolve));
      navigator.locks
        .request(LOCK_PREFIX + this.tabId, () => held)
        // Denied where storage is blocked, where there are no copies either.
        .catch(() => undefined);
      return;
    }
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = ({ data }: MessageEvent<PresenceMessage>) => {
      if (data.kind === 'ask') {
        channel.postMessage({ kind: 'here', tabId: this.tabId });
      }
    };
    this._release = () => channel.close();
  }

  withdraw(): void {
    this._release?.();
    this._release = null;
  }

  /** The ids of all announced tabs, this one included. */
  async openTabs(): Promise<ReadonlySet<string>> {
    const tabs = navigator.locks
      ? await this._lockedTabs()
      : await this._answeringTabs();
    return tabs.add(this.tabId);
  }

  private async _lockedTabs(): Promise<Set<string>> {
    const { held = [], pending = [] } = await navigator.locks.query();
    return new Set(
      [...held, ...pending]
        .map(({ name }) => name ?? '')
        .filter((name) => name.startsWith(LOCK_PREFIX))
        .map((name) => name.slice(LOCK_PREFIX.length))
    );
  }

  private async _answeringTabs(): Promise<Set<string>> {
    const tabs = new Set<string>();
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = ({ data }: MessageEvent<PresenceMessage>) => {
      if (data.kind === 'here') tabs.add(data.tabId);
    };
    channel.postMessage({ kind: 'ask' });
    await new Promise((resolve) => setTimeout(resolve, ANSWER_TIMEOUT_MS));
    channel.close();
    return tabs;
  }
}
