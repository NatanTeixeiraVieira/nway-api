import {
  FindCustomPaymentMethodsByEstablishmentIdDefault,
  PaymentMethodQuery,
} from '@/core/order/payment-method/application/queries/payment-method.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import {
  FindAllOutput,
  FindAllOutputMapper,
} from '@/shared/application/outputs/find-all';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = undefined;

export type FindAllPaymentMethodsDefaultOutput =
  FindAllOutput<FindCustomPaymentMethodsByEstablishmentIdDefault>;

export class FindPaymentMethodsDefaultUseCase implements UseCase<
  Input,
  FindAllPaymentMethodsDefaultOutput
> {
  constructor(
    private readonly paymentMethodQuery: PaymentMethodQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(): Promise<FindAllPaymentMethodsDefaultOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const [paymentMethodsDefault, totalItems] =
      await this.paymentMethodQuery.findCustomPaymentMethodsByEstablishmentIdDefault(
        loggedUser.establishmentId,
      );

    return FindAllOutputMapper.toOutput(paymentMethodsDefault, totalItems);
  }
}
