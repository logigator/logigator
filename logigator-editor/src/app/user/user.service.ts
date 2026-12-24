import {
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  Injectable,
  signal,
  untracked
} from '@angular/core';
import { tap } from 'rxjs/operators';
import { firstValueFrom, type Observable } from 'rxjs';
import { TranslationService } from '../translation/translation.service';
import { UserApiService } from '../api/services/user-api.service';
import type {
  UpdateUserRequest,
  UpdateUserResponse,
  UserResponse
} from '@logigator/contract';
import { isApiError } from '@logigator/contract';
import { ToastService } from '../logging/toast.service';
import { CookieService } from '../storage/cookie.service';
import { isNetworkError } from '../api/api-error';

const AUTH_COOKIE = 'isAuthenticated';

/**
 * The signed-in user's data, driven by the `isAuthenticated` cookie, so
 * `user()` reflects logins and logouts from anywhere: own tab, the login page,
 * another tab, session expiry. Everything reacting to a session change keys off
 * `user()`; the orchestration lives in `SessionLifecycleService` and
 * `CloudSessionService`.
 */
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly userApi = inject(UserApiService);
  private readonly toastService = inject(ToastService);
  private readonly cookieService = inject(CookieService);
  private readonly translation = inject(TranslationService);

  private readonly _hasAuthenticatedFlag = computed(
    () => this.cookieService.get(AUTH_COOKIE) === 'true'
  );

  private readonly _user = signal<UserResponse | null>(null);
  readonly user = this._user.asReadonly();

  private readonly _offline = signal(false);
  /**
   * Whether the browser holds a session whose user could not be asked for,
   * because the request got no answer. `user()` is `null` meanwhile, which then
   * does not mean signed out.
   */
  readonly offline = this._offline.asReadonly();

  constructor() {
    effect(() => {
      if (this._hasAuthenticatedFlag()) {
        this.loadUser();
      } else {
        this._user.set(null);
        this._offline.set(false);
      }
    });

    // `online` alone would miss a network that was up all along and only now
    // reaches the internet.
    const document = inject(DOCUMENT);
    const listeners = new AbortController();
    inject(DestroyRef).onDestroy(() => listeners.abort());
    document.defaultView?.addEventListener(
      'online',
      () => this.retryIfOffline(),
      listeners
    );
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.visibilityState === 'visible') this.retryIfOffline();
      },
      listeners
    );
  }

  /** Fetches the current user; a 401 sets the user to null. */
  loadUser(): void {
    this.userApi.get().subscribe({
      next: (user) => {
        this._offline.set(false);
        this._user.set(user);
      },
      error: (err) => {
        // Local work needs no account, so an offline start says nothing.
        if (isNetworkError(err)) {
          this._offline.set(true);
          return;
        }
        this._offline.set(false);
        // A rejected auth cookie means the server session is gone, so clear
        // the stale cookie too and a later login reads as a real transition.
        // Anything else (a 5xx) leaves the cookie alone: the session
        // may well still be valid.
        if (isApiError(err, 'unauthorized')) {
          this.sessionExpired();
          return;
        }
        this.toastService.error(
          this.translation.translate('user.loadFailed'),
          'UserService',
          err
        );
        this._user.set(null);
      }
    });
  }

  /** Asks for the user again if the last request got no answer. */
  retryIfOffline(): void {
    if (untracked(this._offline)) this.loadUser();
  }

  /**
   * Ends the server session. Pure transport: throws on failure and emits no
   * toast; `SessionLifecycleService` owns the surrounding flow. The server
   * response clears the `isAuthenticated` cookie, which clears `user()`.
   */
  logout(): Promise<void> {
    return firstValueFrom(this.userApi.logout());
  }

  /**
   * Flips to signed-out after a 401 while the auth cookie still claimed
   * otherwise. Clearing the stale cookie makes the cookie signal agree and lets
   * the next login be observed as a real transition.
   */
  sessionExpired(): void {
    this.cookieService.delete(AUTH_COOKIE);
    this._user.set(null);
    this._offline.set(false);
  }

  /**
   * Updates any combination of profile fields. An address change waits on the
   * mail it sends, so the account keeps the old address until the link is
   * opened; `emailVerificationSent` reports that.
   */
  update(req: UpdateUserRequest): Observable<UpdateUserResponse> {
    return this.userApi
      .update(req)
      .pipe(tap((response) => this._user.set(response.user)));
  }
}
