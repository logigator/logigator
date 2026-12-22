import { Body, Controller, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import {
  reportErrorRequestSchema,
  type ReportErrorRequest,
  type ReportErrorResponse
} from '@logigator/contract';
import { type Budget, spendBudgets } from '../common/rate-limit';
import { RedisService } from '../redis/redis.service';
import { SessionUserId } from '../auth/auth.guard';
import { ReportsService } from './reports.service';

const CRASH_WINDOW_SECONDS = 600;
const CRASHES_PER_ADDRESS = 10;

const MANUAL_WINDOW_SECONDS = 3600;
const MANUAL_PER_ACCOUNT = 3;
/** A school behind one NAT is one address, so this leaves room for a class. */
const MANUAL_PER_ADDRESS = 20;

/**
 * Client-side error reports. The path and field-by-field shape are fixed from
 * outside — the editor posts to `/api/report-error`.
 *
 * Unauthenticated on purpose: a crash while signed out is worth hearing about,
 * and requiring a session would silently drop it. The session is read when
 * there is one, since which account hit a bug is most of what makes a report
 * actionable.
 */
@Controller('report-error')
export class ReportsController {
  constructor(
    private readonly reports: ReportsService,
    private readonly redis: RedisService
  ) {}

  /**
   * Rate-limited, as an anonymous write of attacker-chosen text. A report
   * without an error `message` was opened by hand and has budgets of its own,
   * so hand-written ones never use up the room for crashes. Budgeted here and
   * not by the guard, which cannot tell the two apart.
   */
  @Post()
  async report(
    @Body({ schema: reportErrorRequestSchema })
    body: ReportErrorRequest,
    @SessionUserId() reporterId: string | null,
    @Req() request: FastifyRequest
  ): Promise<ReportErrorResponse> {
    if (body.message) {
      await spendBudgets(
        this.redis,
        [
          { key: `rate:report-error:${request.ip}`, limit: CRASHES_PER_ADDRESS }
        ],
        CRASH_WINDOW_SECONDS
      );
    } else {
      await spendBudgets(
        this.redis,
        manualBudgets(request.ip, reporterId),
        MANUAL_WINDOW_SECONDS
      );
    }

    await this.reports.record(body, reporterId);
    return { received: true };
  }
}

function manualBudgets(address: string, reporterId: string | null): Budget[] {
  const budgets = [
    { key: `rate:report-manual:ip:${address}`, limit: MANUAL_PER_ADDRESS }
  ];
  if (reporterId) {
    budgets.push({
      key: `rate:report-manual:user:${reporterId}`,
      limit: MANUAL_PER_ACCOUNT
    });
  }
  return budgets;
}
