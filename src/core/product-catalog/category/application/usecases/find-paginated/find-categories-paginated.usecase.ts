import {
  CategoryQuery,
  FindCategoriesPaginated,
} from '@/core/product-catalog/category/application/queries/category.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  pagination: PaginationParams;
};

type Output = FindCategoriesPaginated;

export class FindCategoriesPaginatedUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly categoryQuery: CategoryQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ pagination }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return await this.categoryQuery.findCategoriesByEstablishmentIdPaginated(
      loggedUser?.establishmentId,
      {
        ...pagination,
        orderBy: pagination.orderBy ?? 'position',
        orderDirection: pagination.orderDirection ?? 'ASC',
      },
    );
  }
}
