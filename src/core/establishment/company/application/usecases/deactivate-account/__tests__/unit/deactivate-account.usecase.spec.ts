import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { DeactivateAccountUseCase } from '@/core/establishment/company/application/usecases/deactivate-account/deactivate-account.usecase';
import { PendingOrdersQuery } from '@/core/establishment/company/application/queries/pending-orders.query';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { PaymentService } from '@/shared/application/services/payment.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('DeactivateAccountUseCase unit tests', () => {
  let sut: DeactivateAccountUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let paymentService: jest.Mocked<PaymentService>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let pendingOrdersQuery: jest.Mocked<PendingOrdersQuery>;

  const makeCollaborator = (): CollaboratorContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
    roleName: 'Establishment Admin',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    establishmentRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    paymentService = {
      createSubscription: jest.fn(),
      cancelSubscription: jest.fn(),
      event: jest.fn(),
    } as unknown as jest.Mocked<PaymentService>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCollaborator()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    pendingOrdersQuery = {
      hasPendingOrders: jest.fn().mockResolvedValue(false),
    } as unknown as jest.Mocked<PendingOrdersQuery>;

    sut = new DeactivateAccountUseCase(
      uow,
      establishmentRepository,
      paymentService,
      loggedUserService,
      pendingOrdersQuery,
    );
  });

  it('should throw NotFoundError when the establishment does not exist', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(null);

    await expect(sut.execute()).rejects.toThrow(
      new NotFoundError(EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND),
    );

    expect(paymentService.cancelSubscription).not.toHaveBeenCalled();
  });

  it('should throw BadRequestError when the establishment has no active subscription', async () => {
    const establishment = EstablishmentDataBuilder({
      subscriptionId: null,
      active: true,
    });
    establishmentRepository.findById.mockResolvedValueOnce(establishment);
    pendingOrdersQuery.hasPendingOrders.mockResolvedValueOnce(false);

    await expect(sut.execute()).rejects.toThrow(
      new BadRequestError(EstablishmentErrorCodeApp.SUBSCRIPTION_NOT_FOUND),
    );

    expect(paymentService.cancelSubscription).not.toHaveBeenCalled();
    expect(establishmentRepository.update).not.toHaveBeenCalled();
  });

  // Takes precedence over the missing-subscription check: it is the only one
  // of the two the establishment admin can act on.
  it('should throw ConflictError when the establishment still has orders in flight, even without a subscription', async () => {
    const establishment = EstablishmentDataBuilder({
      subscriptionId: null,
      active: true,
    });
    establishmentRepository.findById.mockResolvedValueOnce(establishment);
    pendingOrdersQuery.hasPendingOrders.mockResolvedValueOnce(true);

    await expect(sut.execute()).rejects.toThrow(
      new ConflictError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_HAS_PENDING_ORDERS,
      ),
    );

    expect(establishment.active).toBe(true);
    expect(paymentService.cancelSubscription).not.toHaveBeenCalled();
    expect(establishmentRepository.update).not.toHaveBeenCalled();
  });

  it('should deactivate the establishment and cancel its payment subscription', async () => {
    const establishment = EstablishmentDataBuilder({
      subscriptionId: 'sub_123',
      active: true,
    });
    establishmentRepository.findById.mockResolvedValueOnce(establishment);

    await sut.execute();

    expect(establishment.active).toBe(false);
    expect(establishment.subscriptionId).toBeNull();
    expect(establishmentRepository.update).toHaveBeenCalledWith(establishment);
    expect(paymentService.cancelSubscription).toHaveBeenCalledWith({
      subscriptionId: 'sub_123',
    });
  });
});
