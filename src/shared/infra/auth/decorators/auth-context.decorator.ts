import { UserContext } from '@/shared/application/auth/services/logged-user.service';
import { SetMetadata } from '@nestjs/common';

export const AUTH_CONTEXT_KEY = 'AUTH_CONTEXT';

/**
 * Which realm's cookie authenticates this route. Without it AuthGuard falls
 * back to "establishment cookie first", which resolves a collaborator on a
 * customer route whenever both sessions exist in the same browser — and the
 * use case then fails with LOGGED_USER_NOT_FOUND.
 *
 * Applies to a controller or a single handler; the handler wins.
 */
export const AuthContext = (context: UserContext['context']) =>
  SetMetadata(AUTH_CONTEXT_KEY, context);
