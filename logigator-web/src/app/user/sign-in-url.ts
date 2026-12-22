import { Router, UrlTree } from '@angular/router';
import { RETURN_PATH_PARAM } from '@logigator/core';

/**
 * The sign-in form, sending the visitor back to `returnPath` once they are
 * signed in.
 */
export function signInUrl(
  router: Router,
  loginPath: string,
  returnPath: string
): UrlTree {
  return router.createUrlTree([loginPath], {
    queryParams: { [RETURN_PATH_PARAM]: returnPath }
  });
}
