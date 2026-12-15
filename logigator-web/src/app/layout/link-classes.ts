/**
 * The chrome's text-link skins. Plain class strings rather than a component:
 * these are inline links in running chrome, not controls; a button-shaped
 * anchor is `<a lgButton>` instead.
 */

/**
 * A top-level navigation link in the bar. The bar is the same green in both
 * schemes, so its links take their ink from it and wash black on hover rather
 * than reaching for a scheme-following token.
 */
export const BAR_LINK_CLASS =
  'rounded px-3 py-2 text-sm transition-colors hover:bg-black/10';

/** The bar link for the page currently open. */
export const BAR_LINK_ACTIVE_CLASS = 'bg-black/10 font-semibold';

/**
 * The bar's one button, outlined in the bar's own ink and washing black like
 * its links. The vertical padding leaves room for the border, so the two are
 * the same height. No `lgButton` severity fits: the outlined ones take
 * scheme-following colours.
 */
export const BAR_BUTTON_CLASS =
  'items-center gap-1.5 rounded-md border border-surface-900/55 px-3 py-1.75 text-sm font-medium whitespace-nowrap transition-colors hover:bg-black/10';

/** A row in the navigation drawer, on `bg-content`: a full-width touch target. */
export const DRAWER_LINK_CLASS =
  'flex items-center gap-3 rounded-md px-3 py-2.5 text-text transition-colors hover:bg-content-hover';

/**
 * The drawer row for the page currently open. The ink is important because
 * {@link DRAWER_LINK_CLASS} sets one as well, and stays on the element.
 */
export const DRAWER_LINK_ACTIVE_CLASS =
  'bg-content-hover font-medium text-primary!';
