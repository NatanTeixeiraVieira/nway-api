import {
  FindCustomerOrdersPaginated,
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
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  pagination: PaginationParams;
  isFinal: boolean;
};

type Output = FindCustomerOrdersPaginated;

export class FindMyOrdersPaginatedUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly orderQuery: OrderQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ pagination, isFinal }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return this.orderQuery.findOrdersByCustomerIdPaginated(
      Id.ensure(loggedUser.id),
      { ...pagination, isFinal },
    );
  }
}
