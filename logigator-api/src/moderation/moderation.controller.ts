import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards
} from '@nestjs/common';
import {
  moderationActionRequestSchema,
  type ModerationActionRequest,
  type ModerationActionResponse,
  type ModerationReport
} from '@logigator/contract';
import { AuthGuard } from '../auth/auth.guard';
import { UuidParam } from '../common/uuid-param.pipe';
import { ModerationService } from './moderation.service';
import { ModeratorGuard } from './moderator.guard';

/**
 * The routes behind an operator's report mail, for the accounts
 * `MODERATOR_USER_IDS` names: one open report, and acting on it.
 */
@Controller('moderation/reports')
@UseGuards(AuthGuard, ModeratorGuard)
export class ModerationController {
  constructor(private readonly moderation: ModerationService) {}

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  report(@Param('id', UuidParam) id: string): Promise<ModerationReport> {
    return this.moderation.reviewReport(id);
  }

  @Post(':id/action')
  @HttpCode(HttpStatus.OK)
  action(
    @Param('id', UuidParam) id: string,
    @Body({ schema: moderationActionRequestSchema })
    body: ModerationActionRequest
  ): Promise<ModerationActionResponse> {
    return this.moderation.act(id, body);
  }
}
