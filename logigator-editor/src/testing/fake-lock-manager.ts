/** Stand-in for `navigator.locks`, which jsdom lacks. */
export class FakeLockManager {
  private readonly _held = new Set<{ name: string }>();

  async request(name: string, callback: () => Promise<void>): Promise<void> {
    const lock = { name };
    this._held.add(lock);
    try {
      await callback();
    } finally {
      this._held.delete(lock);
    }
  }

  async query(): Promise<{ held: { name: string }[]; pending: never[] }> {
    return { held: [...this._held], pending: [] };
  }
}

/** Installs `locks` (`undefined` to remove them); returns the undo. */
export function installLocks(locks: FakeLockManager | undefined): () => void {
  const original = Object.getOwnPropertyDescriptor(navigator, 'locks');
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: locks
  });
  return () => {
    if (original) Object.defineProperty(navigator, 'locks', original);
    else delete (navigator as { locks?: unknown }).locks;
  };
}
