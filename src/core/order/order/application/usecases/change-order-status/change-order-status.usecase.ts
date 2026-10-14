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
  statusId: string;
};

type Output = void;

export class ChangeOrderStatusUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly orderRepository: OrderRepository,
    private readonly statusRepository: StatusRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly orderEventsService: OrderEventsService,
  ) {}

  async execute({ orderId, statusId }: Input): Promise<Output> {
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

    if (finalStatus && order.statusId.equals(finalStatus.id)) {
      throw new ConflictError(OrderErrorCodeApp.ORDER_ALREADY_FINISHED);
    }

    const status = await this.statusRepository.findById(
      Id.ensure(statusId),
      loggedUser.establishmentId,
    );

    if (!status) {
      throw new NotFoundError(OrderErrorCodeApp.ORDER_STATUS_NOT_FOUND);
    }

    // Reaching the final status through here would set statusId without
    // finishedAt, leaving the order permanently stuck: every later call to
    // this use case and to finalize is then rejected as ORDER_ALREADY_FINISHED.
    if (status.isFinal) {
      throw new ConflictError(OrderErrorCodeApp.FINAL_STATUS_REQUIRES_FINISH);
    }

    const previousStatusId = order.statusId;

    order.changeStatus(status.id);

    if (order.hasErrors()) {
      throw new EntityValidationError(order.notification.toJSON());
    }

    const changed = await this.uow.do(() =>
      this.orderRepository.tryChangeStatus(order, previousStatusId),
    );

    if (!changed) {
      throw await orderTransitionConflict(
        this.orderRepository,
        order.id,
        loggedUser.establishmentId,
      );
    }

    this.orderEventsService.emitOrderStatusChanged(
      loggedUser.establishmentId.value,
      {
        id: order.id.value,
        orderNumber: order.orderNumber!,
        statusId: status.id.value,
        statusName: status.name,
        statusColor: status.color.value,
      },
    );
  }
}
