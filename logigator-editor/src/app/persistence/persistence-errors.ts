import { ApiRequestError } from '@logigator/contract';

export class AuthRequiredError extends Error {
  constructor() {
    super('AuthRequired');
    this.name = 'AuthRequiredError';
  }
}

/**
 * A cloud document loaded under a different account than the one signed in;
 * saving it would write into the wrong account. Like {@link AuthRequiredError},
 * the thrower has already toasted the specific reason.
 */
export class ForeignDocumentError extends Error {
  constructor() {
    super('ForeignDocument');
    this.name = 'ForeignDocumentError';
  }
}

const reportedErrors = new WeakSet<object>();

/** Marks a save-path error as shown to the user where it was caught. */
export function markSaveErrorReported(err: unknown): void {
  if (typeof err === 'object' && err !== null) reportedErrors.add(err);
}

/** A failed write to the browser store, already toasted by the thrower. */
export class LocalSaveError extends Error {
  constructor(cause: unknown) {
    super('LocalSave', { cause });
    this.name = 'LocalSaveError';
  }
}

/** A document this browser's storage does not hold, or no longer. */
export class MissingRecordError extends Error {
  constructor(kind: 'project' | 'component', id: string) {
    super(`No browser ${kind} with id ${id}`);
    this.name = 'MissingRecordError';
  }
}

/**
 * Whether a save-path error was already surfaced where it was raised, so outer
 * flows must not stack a generic failure toast on top.
 */
export function isHandledSaveError(err: unknown): boolean {
  return (
    err instanceof AuthRequiredError ||
    err instanceof ForeignDocumentError ||
    err instanceof LocalSaveError ||
    (typeof err === 'object' && err !== null && reportedErrors.has(err))
  );
}

/**
 * A failure as a toast detail line. An {@link ApiRequestError} carries the
 * API's own message, so a rejected document names what did not parse.
 */
export function formatHttpError(err: unknown): string {
  if (err instanceof ApiRequestError) {
    return `${err.code}: ${err.message}`;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}
