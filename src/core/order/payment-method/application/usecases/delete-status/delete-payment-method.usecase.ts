import { PaymentMethodErrorCodeApp } from '@/core/order/payment-method/application/error/code/payment-method-error-code-app';
import { PaymentMethodUsageQuery } from '@/core/order/payment-method/application/queries/payment-method-usage.query';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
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
  id: string;
};

export class DeletePaymentMethodUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly paymentMethodRepository: PaymentMethodRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly paymentMethodUsageQuery: PaymentMethodUsageQuery,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const id = Id.ensure(input.id);

    const paymentMethod = await this.paymentMethodRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!paymentMethod) {
      throw new NotFoundError(
        PaymentMethodErrorCodeApp.PAYMENT_METHOD_NOT_FOUND,
      );
    }

    // Orders keep a snapshot-free FK to this row, so a delivered order is
    // unaffected by the soft delete — but an order still in flight was placed
    // expecting to be paid this way.
    const isInUse = await this.paymentMethodUsageQuery.isUsedByPendingOrder(id);

    if (isInUse) {
      throw new ConflictError(PaymentMethodErrorCodeApp.PAYMENT_METHOD_IN_USE);
    }

    paymentMethod.delete({ deletedBy: Id.ensure(loggedUser.id) });

    if (paymentMethod.hasErrors()) {
      throw new EntityValidationError(paymentMethod.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.paymentMethodRepository.delete(paymentMethod);
    });
  }
}
