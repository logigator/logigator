/** A stack frame ending in a line and a column, as every engine writes one. */
const LOCATED_FRAME = /:\d+:\d+\)*$/;

/**
 * Whether an uncaught error comes from a script that isn't the editor's: a
 * browser extension, or one the browser or another app injected into the page.
 *
 * Browsers hide the details of an error in such a script and report a bare
 * event without `error` or `filename`, which Angular wraps in an `Error` with
 * a stack of its own; so the event is read before the stack. Otherwise an
 * error is foreign only if its stack names places and none of them is a script
 * under `baseUri`. The page itself is not a script: an injected one can carry
 * its address.
 */
export function isForeignError(
  error: unknown,
  baseUri = document.baseURI
): boolean {
  if (!(error instanceof Error)) return false;

  const { cause, message, stack } = error;
  if (cause instanceof ErrorEvent && !cause.error && !cause.filename) {
    return true;
  }

  // Chrome's stack starts with the message, which can name an address too.
  const frames = (stack ?? '')
    .replace(message, () => '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => LOCATED_FRAME.test(line));
  return frames.length > 0 && !frames.some((frame) => isOwn(frame, baseUri));
}

function isOwn(frame: string, baseUri: string): boolean {
  const base = new URL('.', baseUri).href;
  const start = frame.indexOf(base);
  return (
    start !== -1 &&
    /^[^\s()?#]*\.js(?:[?#][^\s()]*)?:\d+/.test(
      frame.slice(start + base.length)
    )
  );
}
