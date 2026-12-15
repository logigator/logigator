import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MailModule } from '../mail/mail.module';
import { UsersModule } from '../users/users.module';
import { MachineModerationService } from './machine-moderation.service';
import { ModerationController } from './moderation.controller';
import { ModerationService } from './moderation.service';
import { ModeratorGuard } from './moderator.guard';

/**
 * Moderation: acting on reports and on the machine's verdicts, from the CLI
 * and from the page an operator's report mail links to. `MailModule` for the
 * owner's mails and the operator's report mail, `AuthModule` and `UsersModule` for
 * the page's routes, which need a signed-in moderator.
 */
@Module({
  imports: [MailModule, AuthModule, UsersModule],
  controllers: [ModerationController],
  providers: [ModerationService, MachineModerationService, ModeratorGuard],
  exports: [ModerationService, MachineModerationService]
})
export class ModerationModule {}
