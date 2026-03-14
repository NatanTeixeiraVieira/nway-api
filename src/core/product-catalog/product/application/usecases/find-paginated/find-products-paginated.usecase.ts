import {
  FindProductsPaginated,
  ProductQuery,
} from '@/core/product-catalog/product/application/queries/product.query';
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

type Output = FindProductsPaginated;

export class FindProductsPaginatedUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly productQuery: ProductQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ pagination }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return await this.productQuery.findProductsByEstablishmentPaginated(
      loggedUser?.establishmentId,
      {
        ...pagination,
        orderBy: pagination.orderBy ?? 'createdAt',
        orderDirection: pagination.orderDirection ?? 'DESC',
      },
    );
  }
}
