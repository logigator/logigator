import type { DocumentReportReason } from '@logigator/contract';
import type { TranslationService } from '../translation/translation.service';

/**
 * A report reason by the report form's label, in the page's language: the
 * category an automatic hide names to its owner, and a report's reason to a
 * moderator. The machine names no category only if an older API answered,
 * and `other` is the honest label then.
 */
export function reportReasonLabel(
  translation: TranslationService,
  reason: DocumentReportReason | null
): string {
  return translation.translate(
    `pages.community.report.reasons.${reason ?? 'other'}`
  );
}
