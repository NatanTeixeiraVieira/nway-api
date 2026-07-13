import { PaymentMethodErrorCodeApp } from '@/core/order/payment-method/application/error/code/payment-method-error-code-app';
import {
  PaymentMethodOutput,
  PaymentMethodOutputMapper,
} from '@/core/order/payment-method/application/outputs/payment-method.output';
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
  name: string;
};

export class UpdatePaymentMethodUseCase implements UseCase<
  Input,
  PaymentMethodOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly paymentMethodRepository: PaymentMethodRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly paymentMethodOutputMapper: PaymentMethodOutputMapper,
  ) {}

  async execute(input: Input): Promise<PaymentMethodOutput> {
    const loggedUser = this.getLoggedUser();

    const id = Id.ensure(input.id);

    await this.validatePaymentMethodExists(
      input.name,
      loggedUser.establishmentId,
      id,
    );

    const paymentMethod = await this.paymentMethodRepository.findById(
      id,
      loggedUser.establishmentId,
    );

    if (!paymentMethod) {
      throw new NotFoundError(
        PaymentMethodErrorCodeApp.PAYMENT_METHOD_NOT_FOUND,
      );
    }

    paymentMethod.update({
      name: input.name,
      updatedBy: Id.ensure(loggedUser.id),
    });

    if (paymentMethod.hasErrors()) {
      throw new EntityValidationError(paymentMethod.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.paymentMethodRepository.update(paymentMethod);
    });

    return this.paymentMethodOutputMapper.toOutput(paymentMethod);
  }

  private getLoggedUser() {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    return loggedUser;
  }

  private async validatePaymentMethodExists(
    name: string,
    establishmentId: Id,
    excludeId: Id,
  ) {
    const paymentMethodExists =
      await this.paymentMethodRepository.existsByNameAndEstablishmentId(
        name,
        establishmentId,
        excludeId,
      );

    if (paymentMethodExists) {
      throw new ConflictError(
        PaymentMethodErrorCodeApp.PAYMENT_METHOD_NAME_ALREADY_EXISTS,
      );
    }
  }
}
