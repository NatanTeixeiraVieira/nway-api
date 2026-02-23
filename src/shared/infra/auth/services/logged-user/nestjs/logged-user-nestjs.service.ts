import {
  LoggedUserService,
  UserContext,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST })
export class LoggedUserNestjsService implements LoggedUserService {
  private loggedUser: UserContext | null = null;

  getLoggedUser<T extends UserContext['context']>(
    context: T,
  ): Extract<UserContext, { context: T }> {
    if (!this.loggedUser || this.loggedUser.context !== context) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return this.loggedUser as Extract<UserContext, { context: T }>;
  }

  setLoggedUser(user: UserContext) {
    this.loggedUser = user;
  }
}
