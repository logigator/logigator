import * as z from 'zod';
import {
  circuitPreviewSchema,
  documentVisibilitySchema
} from '../document/document.contract';
import { documentReportReasonSchema } from '../report/report.contract';
import { siteLanguageSchema } from '../document/document-text.contract';

/**
 * What a moderator can do about a report:
 * - `hide` takes the document out of the community, or confirms the machine's
 *   hide as a moderator's, with a reason its owner is shown;
 * - `unhide` puts it back;
 * - `dismiss` closes the report and leaves the document as it is.
 */
export const moderationActionSchema = z.enum(['hide', 'unhide', 'dismiss']);

export type ModerationAction = z.infer<typeof moderationActionSchema>;

/**
 * `GET /api/moderation/reports/:id`, for a moderator: one open report and its
 * document as the document stands now, not as it was reported, since its
 * author may have edited it since.
 */
export const moderationReportSchema = z
  .object({
    id: z.uuid(),
    createdAt: z.string(),
    source: z.enum(['reader', 'machine']),
    reason: documentReportReasonSchema,
    /** The reader's own words, or the machine's verdict and note. */
    explanation: z.string(),
    /** The address a reader left for a reply, if any. */
    contactEmail: z.string().nullable(),
    kind: z.enum(['project', 'component']),
    /** Null once the document is deleted: the report outlives it. */
    document: z
      .object({
        link: z.uuid(),
        name: z.string(),
        /** Markdown source, as its author wrote it. */
        description: z.string(),
        visibility: documentVisibilitySchema,
        /** Who hid it, null while it is not hidden. */
        hiddenBy: z.enum(['moderator', 'machine']).nullable(),
        preview: circuitPreviewSchema.nullable(),
        /** The language its owner's mails are written in. */
        ownerLanguage: siteLanguageSchema,
        /**
         * A reason for a hide in the owner's language, from the report's
         * category, for the moderator to keep or rewrite.
         */
        suggestedReason: z.string()
      })
      .loose()
      .nullable(),
    /**
     * The actions open for the report in the state it is in, the one that
     * agrees with the report first.
     */
    actions: z.array(moderationActionSchema)
  })
  .loose();

export type ModerationReport = z.infer<typeof moderationReportSchema>;

/** The longest hide reason or dismissal note the columns hold. */
export const MAX_MODERATION_NOTE_LENGTH = 500;

const note = z.string().trim().min(1).max(MAX_MODERATION_NOTE_LENGTH);

/** `POST /api/moderation/reports/:id/action`, for a moderator. */
export const moderationActionRequestSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('hide'),
    /** Shown to the owner, in the mail and on the document's page. */
    reason: note
  }),
  z.object({ action: z.literal('unhide') }),
  z.object({
    action: z.literal('dismiss'),
    /** Kept on the report only. */
    note
  })
]);

export type ModerationActionRequest = z.infer<
  typeof moderationActionRequestSchema
>;

export const moderationActionResponseSchema = z
  .object({
    /** Whether the owner was told of a hide or an unhide by mail. */
    ownerMailed: z.boolean()
  })
  .loose();

export type ModerationActionResponse = z.infer<
  typeof moderationActionResponseSchema
>;
