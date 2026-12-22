import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  moderationActionResponseSchema,
  moderationReportSchema,
  type ModerationActionRequest,
  type ModerationActionResponse,
  type ModerationReport
} from '@logigator/contract';
import { ApiBaseService } from './api-base.service';

/**
 * The moderation routes under `/api/moderation`, open to a signed-in account
 * the API lists as a moderator and refused (`403`) to any other.
 */
@Injectable({ providedIn: 'root' })
export class ModerationApiService {
  private readonly api = inject(ApiBaseService);

  /** GET /api/moderation/reports/:id — the open report and its document as it is now. */
  public report(id: string): Observable<ModerationReport> {
    return this.api.get(
      `/api/moderation/reports/${encodeURIComponent(id)}`,
      moderationReportSchema
    );
  }

  /** POST /api/moderation/reports/:id/action — resolves the report. */
  public act(
    id: string,
    body: ModerationActionRequest
  ): Observable<ModerationActionResponse> {
    return this.api.post(
      `/api/moderation/reports/${encodeURIComponent(id)}/action`,
      moderationActionResponseSchema,
      body
    );
  }
}
