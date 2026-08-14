import { FavoriteQuery } from '@/core/customer/favorite/application/queries/favorite.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Output = {
  count: number;
};

export class CountFavoritesUseCase implements UseCase<void, Output> {
  constructor(
    private readonly favoriteQuery: FavoriteQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const count = await this.favoriteQuery.countByCustomerId(
      Id.ensure(loggedUser.id),
    );

    return { count };
  }
}
