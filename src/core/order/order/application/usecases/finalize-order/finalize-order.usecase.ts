import { OrderErrorCodeApp } from '@/core/order/order/application/error/code/order-error-code-app';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { orderTransitionConflict } from '@/core/order/order/application/services/order-transition-conflict';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  orderId: string;
};

type Output = void;

export class FinalizeOrderUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly orderRepository: OrderRepository,
    private readonly statusRepository: StatusRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly orderEventsService: OrderEventsService,
  ) {}

  async execute({ orderId }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const order = await this.orderRepository.findById(
      Id.ensure(orderId),
      loggedUser.establishmentId,
    );

    if (!order) {
      throw new NotFoundError(OrderErrorCodeApp.ORDER_NOT_FOUND);
    }

    if (order.canceledAt) {
      throw new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_CANCELED);
    }

    const finalStatus =
      await this.statusRepository.findFinalStatusByEstablishmentId(
        loggedUser.establishmentId,
      );

    if (!finalStatus) {
      throw new NotFoundError(OrderErrorCodeApp.FINAL_STATUS_NOT_FOUND);
    }

    if (order.statusId.equals(finalStatus.id)) {
      throw new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_FINISHED);
    }

    const previousStatusId = order.statusId;

    order.finish(finalStatus.id);

    if (order.hasErrors()) {
      throw new EntityValidationError(order.notification.toJSON());
    }

    const finished = await this.uow.do(() =>
      this.orderRepository.tryFinish(order, previousStatusId),
    );

    if (!finished) {
      throw await orderTransitionConflict(
        this.orderRepository,
        order.id,
        loggedUser.establishmentId,
      );
    }

    this.orderEventsService.emitOrderFinished(
      loggedUser.establishmentId.value,
      {
        id: order.id.value,
        orderNumber: order.orderNumber!,
        statusId: finalStatus.id.value,
        statusName: finalStatus.name,
        statusColor: finalStatus.color.value,
        finishedAt: order.finishedAt!,
      },
    );
  }
}
