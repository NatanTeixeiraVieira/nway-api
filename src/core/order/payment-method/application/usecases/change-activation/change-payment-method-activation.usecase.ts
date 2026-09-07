import { PaymentMethodErrorCodeApp } from '@/core/order/payment-method/application/error/code/payment-method-error-code-app';
import {
  PaymentMethodOutput,
  PaymentMethodOutputMapper,
} from '@/core/order/payment-method/application/outputs/payment-method.output';
import { PaymentMethodQuery } from '@/core/order/payment-method/application/queries/payment-method.query';
import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id?: string;
  paymentMethodDefaultId?: string;
  active: boolean;
};

export class ChangePaymentMethodActivationUseCase implements UseCase<
  Input,
  PaymentMethodOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly paymentMethodRepository: PaymentMethodRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly paymentMethodQuery: PaymentMethodQuery,
    private readonly paymentMethodOutputMapper: PaymentMethodOutputMapper,
  ) {}

  async execute(input: Input): Promise<PaymentMethodOutput> {
    if (!input.id && !input.paymentMethodDefaultId) {
      throw new BadRequestError(
        PaymentMethodErrorCodeApp.INVALID_PAYMENT_METHOD_OR_PAYMENT_METHOD_DEFAULT,
      );
    }

    if (!input.id) {
      return await this.createPaymentMethod(input);
    }

    return await this.changeActivation(input);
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

  private async createPaymentMethod(
    input: Input,
  ): Promise<PaymentMethodOutput> {
    const loggedUser = this.getLoggedUser();

    const establishmentHasPayment =
      await this.paymentMethodQuery.paymentMethodDefaulExistsByIdAndEstablishmentId(
        Id.ensure(input.paymentMethodDefaultId),
        loggedUser.establishmentId,
      );

    if (establishmentHasPayment) {
      throw new ConflictError(
        PaymentMethodErrorCodeApp.ESTABLISHMENT_ALREADY_HAS_PAYMENT_METHOD,
      );
    }

    const paymentMethodDefault =
      await this.paymentMethodQuery.findPaymentMethodDefaultById(
        Id.ensure(input.paymentMethodDefaultId),
      );

    if (!paymentMethodDefault) {
      throw new NotFoundError(
        PaymentMethodErrorCodeApp.PAYMENT_METHOD_DEFAULT_NOT_FOUND,
      );
    }

    const paymentMethod = PaymentMethod.create({
      establishmentId: loggedUser.establishmentId,
      createdBy: Id.ensure(loggedUser.id),
      name: paymentMethodDefault?.name,
      code: paymentMethodDefault.code,
    });

    await this.uow.do(async () => {
      await this.paymentMethodRepository.create(paymentMethod);
    });

    return this.paymentMethodOutputMapper.toOutput(paymentMethod);
  }

  private async changeActivation(input: Input): Promise<PaymentMethodOutput> {
    const loggedUser = this.getLoggedUser();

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

    paymentMethod.changeActivation({
      active: input.active,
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
}
