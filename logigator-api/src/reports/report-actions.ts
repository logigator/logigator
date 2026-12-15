import type { ModerationAction, ModerationReport } from '@logigator/contract';

/**
 * What can be done about an open report, given who sent it and its document
 * as it stands, the action that agrees with the report first. The one rule the
 * page, the mail and its `db:moderate` commands follow, and the one
 * `ModerationService.resolve` holds in SQL:
 * - a deleted document leaves only closing the report;
 * - a hide by the machine waits for a person to confirm it (`hide`, which
 *   makes it theirs) or reverse it, and the machine's report about it cannot
 *   be closed alone; a reader's report beside it can;
 * - a moderator's hide can be reversed, or the report closed beside it;
 * - anything else can be hidden, or the report closed.
 */
export function availableActions(
  source: ModerationReport['source'],
  document: Pick<NonNullable<ModerationReport['document']>, 'hiddenBy'> | null
): ModerationAction[] {
  if (!document) return ['dismiss'];
  switch (document.hiddenBy) {
    case 'machine':
      return source === 'machine'
        ? ['hide', 'unhide']
        : ['hide', 'unhide', 'dismiss'];
    case 'moderator':
      return ['unhide', 'dismiss'];
    case null:
      return ['hide', 'dismiss'];
  }
}
