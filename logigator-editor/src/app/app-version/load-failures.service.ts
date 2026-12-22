import { Injectable } from '@angular/core';
import { Observable, ReplaySubject } from 'rxjs';

export interface LoadFailure {
  error: unknown;
  /** Originating class, as for `ToastService`. */
  context: string;
  /** The user was already told what failed. */
  explained: boolean;
}

/** What the engines throw when an `import()` can't fetch its chunk; none of
 * them gives the error a type or code of its own. */
const CHUNK_ERRORS =
  /dynamically imported module|importing a module script failed/i;

export function isChunkLoadError(error: unknown): boolean {
  return error instanceof Error && CHUNK_ERRORS.test(error.message);
}

/**
 * Collects the parts of the build that could not be fetched. Free of
 * dependencies, so the translation loader can report before the app exists;
 * `AppVersionService` replays what came before it and tells the user.
 */
@Injectable({ providedIn: 'root' })
export class LoadFailuresService {
  private readonly _failures$ = new ReplaySubject<LoadFailure>();
  public readonly failures$: Observable<LoadFailure> =
    this._failures$.asObservable();

  /**
   * Takes over telling the user when `error` is a chunk that did not load.
   * `false` leaves any other error to the caller.
   */
  public report(error: unknown, context: string): boolean {
    if (!isChunkLoadError(error)) return false;
    this._failures$.next({ error, context, explained: false });
    return true;
  }

  /** As {@link report}, for a failure the caller shows its own message for. */
  public reportExplained(error: unknown, context: string): void {
    this._failures$.next({ error, context, explained: true });
  }
}
