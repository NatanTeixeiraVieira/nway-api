import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { PaymentService } from '@/shared/application/services/payment.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

type Input = undefined;

export class DeactivateAccountUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly paymentService: PaymentService,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );
    const establishment = await this.establishmentRepository.findById(
      loggedUser.establishmentId,
    );

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    if (!establishment.subscriptionId) {
      throw new BadRequestError(
        EstablishmentErrorCodeApp.SUBSCTIPTION_NOT_FOUND,
      );
    }

    const { subscriptionId } = establishment;

    establishment.deactivate();

    return await this.uow.do(async () => {
      await this.establishmentRepository.update(establishment);

      await this.paymentService.cancelSubscription({ subscriptionId });
    });
  }
}
