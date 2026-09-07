import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { PendingOrdersQuery } from '@/core/establishment/company/application/queries/pending-orders.query';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ConflictError } from '@/shared/application/errors/conflict-error';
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
    private readonly pendingOrdersQuery: PendingOrdersQuery,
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

    // Unlike a platform-initiated suspension, self-deactivation does not
    // cancel orders in flight — so it may only happen once every order is
    // either finished or canceled, leaving no customer waiting on a store
    // that just went away.
    //
    // Checked before the subscription so the establishment is told the one
    // thing it can act on; a missing subscription is a consistency problem on
    // our side, not something the admin can resolve by clicking anything.
    const hasPendingOrders = await this.pendingOrdersQuery.hasPendingOrders(
      loggedUser.establishmentId,
    );

    if (hasPendingOrders) {
      throw new ConflictError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_HAS_PENDING_ORDERS,
      );
    }

    if (!establishment.subscriptionId) {
      throw new BadRequestError(
        EstablishmentErrorCodeApp.SUBSCRIPTION_NOT_FOUND,
      );
    }

    const { subscriptionId } = establishment;

    establishment.deactivateBySelf();

    return await this.uow.do(async () => {
      await this.establishmentRepository.update(establishment);

      await this.paymentService.cancelSubscription({ subscriptionId });
    });
  }
}
