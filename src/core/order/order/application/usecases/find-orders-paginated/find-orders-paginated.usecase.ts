import {
  FindOrdersPaginated,
  OrderQuery,
} from '@/core/order/order/application/queries/order.query';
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
  search?: string;
  statusId?: string;
  isFinal?: boolean;
  canceled?: boolean;
};

type Output = FindOrdersPaginated;

export class FindOrdersPaginatedUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly orderQuery: OrderQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({
    pagination,
    search,
    statusId,
    isFinal,
    canceled,
  }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return await this.orderQuery.findOrdersByEstablishmentIdPaginated(
      loggedUser.establishmentId,
      { ...pagination, search, statusId, isFinal, canceled },
    );
  }
}
