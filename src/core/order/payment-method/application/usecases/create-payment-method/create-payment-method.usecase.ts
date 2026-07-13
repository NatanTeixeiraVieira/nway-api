import { PaymentMethodErrorCodeApp } from '@/core/order/payment-method/application/error/code/payment-method-error-code-app';
import {
  PaymentMethodOutput,
  PaymentMethodOutputMapper,
} from '@/core/order/payment-method/application/outputs/payment-method.output';
import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  name: string;
};

export class CreatePaymentMethodUseCase implements UseCase<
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
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const paymentMethodExists =
      await this.paymentMethodRepository.existsByNameAndEstablishmentId(
        input.name,
        loggedUser.establishmentId,
      );

    if (paymentMethodExists) {
      throw new ConflictError(
        PaymentMethodErrorCodeApp.PAYMENT_METHOD_ALREADY_EXISTS,
      );
    }

    const paymentMethod = PaymentMethod.create({
      establishmentId: loggedUser.establishmentId,
      createdBy: Id.ensure(loggedUser.id),
      name: input.name,
    });

    if (paymentMethod.hasErrors()) {
      throw new EntityValidationError(paymentMethod.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.paymentMethodRepository.create(paymentMethod);
    });

    return this.paymentMethodOutputMapper.toOutput(paymentMethod);
  }
}
