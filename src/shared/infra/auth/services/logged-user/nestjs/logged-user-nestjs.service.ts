import {
  LoggedUserService,
  UserContext,
} from '@/shared/application/auth/services/logged-user.service';
import { Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST })
export class LoggedUserNestjsService implements LoggedUserService {
  private loggedUser: UserContext | null = null;

  getLoggedUser<T extends UserContext['context']>(
    context: T,
  ): Extract<UserContext, { context: T }> | null {
    return this.loggedUser && this.loggedUser.context === context
      ? (this.loggedUser as Extract<UserContext, { context: T }>)
      : null;
  }

  setLoggedUser(user: UserContext) {
    this.loggedUser = user;
  }
}
