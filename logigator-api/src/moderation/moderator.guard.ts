import {
  type CanActivate,
  type ExecutionContext,
  HttpStatus,
  Inject,
  Injectable
} from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { ApiException } from '../common/api-exception';
import { ENV, type Env } from '../config/env';

/**
 * Lets through the accounts `MODERATOR_USER_IDS` names. Runs after
 * `AuthGuard`, which loads the account, so a session alone is never enough.
 */
@Injectable()
export class ModeratorGuard implements CanActivate {
  private readonly moderators: ReadonlySet<string>;

  constructor(@Inject(ENV) env: Env) {
    this.moderators = new Set(env.MODERATOR_USER_IDS);
  }

  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<FastifyRequest>();
    if (!user) {
      throw new Error('ModeratorGuard requires AuthGuard before it.');
    }
    if (!this.moderators.has(user.id)) {
      throw new ApiException(
        HttpStatus.FORBIDDEN,
        'forbidden',
        'This account does not moderate.'
      );
    }
    return true;
  }
}
