let requested = false;

/**
 * Asks the browser not to clear this site's storage on its own, once per
 * session and only if it hasn't agreed yet: Firefox shows a prompt, the others
 * decide silently. A refusal changes nothing.
 */
export async function requestPersistentStorage(): Promise<void> {
  if (requested) return;
  requested = true;
  try {
    // Missing on plain HTTP.
    if (await navigator.storage?.persisted?.()) return;
    await navigator.storage?.persist?.();
  } catch {
    // Not granted, which is where every browser starts.
  }
}
