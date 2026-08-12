import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import {
  OrderDetail,
  OrderQuery,
} from '@/core/order/order/application/queries/order.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
};

type Output = OrderDetail;

export class FindOrderByIdUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly orderQuery: OrderQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ id }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const order = await this.orderQuery.findOrderByIdAndEstablishmentId(
      Id.ensure(id),
      loggedUser.establishmentId,
    );

    if (!order) {
      throw new NotFoundError(OrderErrorCodeApp.ORDER_NOT_FOUND);
    }

    return order;
  }
}
