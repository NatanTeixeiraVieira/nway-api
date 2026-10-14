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
  reason: string;
};

type Output = void;

export class CancelOrderUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly orderRepository: OrderRepository,
    private readonly statusRepository: StatusRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly orderEventsService: OrderEventsService,
  ) {}

  async execute({ orderId, reason }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const order = await this.orderRepository.findByIdAndCustomerId(
      Id.ensure(orderId),
      Id.ensure(loggedUser.id),
    );

    if (!order) {
      throw new NotFoundError(OrderErrorCodeApp.ORDER_NOT_FOUND);
    }

    if (order.canceledAt) {
      throw new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_CANCELED);
    }

    const status = await this.statusRepository.findById(
      order.statusId,
      order.establishmentId,
    );

    if (!status) {
      throw new NotFoundError(OrderErrorCodeApp.ORDER_STATUS_NOT_FOUND);
    }

    if (!status.allowCancellation) {
      throw new ConflictError(OrderErrorCodeApp.ORDER_CANCELLATION_NOT_ALLOWED);
    }

    order.cancel(reason);

    if (order.hasErrors()) {
      throw new EntityValidationError(order.notification.toJSON());
    }

    // Guarded on the status allowCancellation was checked against: if the
    // store moved the order on in the meantime, that check no longer holds.
    const canceled = await this.uow.do(() =>
      this.orderRepository.tryCancel(order, status.id),
    );

    if (!canceled) {
      throw await orderTransitionConflict(
        this.orderRepository,
        order.id,
        order.establishmentId,
      );
    }

    this.orderEventsService.emitOrderCanceled(order.establishmentId.value, {
      id: order.id.value,
      orderNumber: order.orderNumber!,
      canceledAt: order.canceledAt!,
      cancelationReason: order.cancelationReason!,
      statusId: status.id.value,
      statusName: status.name,
      statusColor: status.color.value,
    });
  }
}
