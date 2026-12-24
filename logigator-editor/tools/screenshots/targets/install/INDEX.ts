import { DESKTOP_VIEWPORT } from '../../lib/config.ts';
import type { Shot, Target } from '../../lib/target.ts';
import { SHOTS } from '../docs/shots.ts';

/**
 * The screenshots of the browser's install dialog, under
 * `logigator-editor/public/`: two of the documentation's shots, one per form
 * factor. The web manifest names the files and their sizes, and has one set of
 * them for every language.
 */
const FORM_FACTORS: Readonly<Record<string, string>> = {
  'board-overview': 'wide',
  'phone-layout': 'narrow'
};

export default {
  locales: ['en'],
  themes: ['dark'],
  viewport: DESKTOP_VIEWPORT,
  base: 'http://localhost:4200/editor',
  layout: () => 'public',
  shots: SHOTS.filter(({ name }) => name in FORM_FACTORS),
  fileName: ({ name }: Shot) => `install-${FORM_FACTORS[name]}.webp`
} satisfies Target;
