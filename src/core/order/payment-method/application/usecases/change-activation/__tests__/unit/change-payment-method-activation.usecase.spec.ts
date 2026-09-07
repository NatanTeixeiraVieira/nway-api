import { PaymentMethodErrorCodeApp } from '@/core/order/payment-method/application/error/code/payment-method-error-code-app';
import { PaymentMethodOutputMapper } from '@/core/order/payment-method/application/outputs/payment-method.output';
import { PaymentMethodQuery } from '@/core/order/payment-method/application/queries/payment-method.query';
import { ChangePaymentMethodActivationUseCase } from '@/core/order/payment-method/application/usecases/change-activation/change-payment-method-activation.usecase';
import { PaymentMethod } from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ChangePaymentMethodActivationUseCase unit tests', () => {
  let sut: ChangePaymentMethodActivationUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let paymentMethodRepository: jest.Mocked<PaymentMethodRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let paymentMethodQuery: jest.Mocked<PaymentMethodQuery>;
  let paymentMethodOutputMapper: { toOutput: jest.Mock };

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

    paymentMethodRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      existsByNameAndEstablishmentId: jest.fn(),
    } as unknown as jest.Mocked<PaymentMethodRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCollaborator()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    paymentMethodQuery = {
      findPaymentMethodDefaultById: jest.fn(),
      paymentMethodDefaulExistsByIdAndEstablishmentId: jest.fn(),
      findCustomPaymentMethodsByEstablishmentIdPaginated: jest.fn(),
      findCustomPaymentMethodsByEstablishmentIdDefault: jest.fn(),
    } as unknown as jest.Mocked<PaymentMethodQuery>;

    paymentMethodOutputMapper = {
      toOutput: jest.fn((paymentMethod) => paymentMethod.toJSON()),
    };

    sut = new ChangePaymentMethodActivationUseCase(
      uow,
      paymentMethodRepository,
      loggedUserService,
      paymentMethodQuery,
      paymentMethodOutputMapper as unknown as PaymentMethodOutputMapper,
    );
  });

  it('should throw BadRequestError when neither id nor paymentMethodDefaultId is given', async () => {
    await expect(sut.execute({ active: true })).rejects.toThrow(
      new BadRequestError(
        PaymentMethodErrorCodeApp.INVALID_PAYMENT_METHOD_OR_PAYMENT_METHOD_DEFAULT,
      ),
    );

    expect(paymentMethodRepository.findById).not.toHaveBeenCalled();
  });

  describe('creation mode (no id given)', () => {
    it('should throw ConflictError when the establishment already has an instance of that default payment method', async () => {
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);
      paymentMethodQuery.paymentMethodDefaulExistsByIdAndEstablishmentId.mockResolvedValueOnce(
        true,
      );

      await expect(
        sut.execute({
          paymentMethodDefaultId: Id.ensure().value,
          active: true,
        }),
      ).rejects.toThrow(
        new ConflictError(
          PaymentMethodErrorCodeApp.ESTABLISHMENT_ALREADY_HAS_PAYMENT_METHOD,
        ),
      );

      expect(paymentMethodRepository.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundError when the default payment method does not exist', async () => {
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);
      paymentMethodQuery.paymentMethodDefaulExistsByIdAndEstablishmentId.mockResolvedValueOnce(
        false,
      );
      paymentMethodQuery.findPaymentMethodDefaultById.mockResolvedValueOnce(
        null,
      );

      await expect(
        sut.execute({
          paymentMethodDefaultId: Id.ensure().value,
          active: true,
        }),
      ).rejects.toThrow(
        new NotFoundError(
          PaymentMethodErrorCodeApp.PAYMENT_METHOD_DEFAULT_NOT_FOUND,
        ),
      );

      expect(paymentMethodRepository.update).not.toHaveBeenCalled();
    });

    it('should create a new payment method from the default catalog when none exists yet', async () => {
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);
      paymentMethodQuery.paymentMethodDefaulExistsByIdAndEstablishmentId.mockResolvedValueOnce(
        false,
      );
      paymentMethodQuery.findPaymentMethodDefaultById.mockResolvedValueOnce({
        id: Id.ensure().value,
        name: 'Pix',
        code: 'pix',
      });

      const result = await sut.execute({
        paymentMethodDefaultId: Id.ensure().value,
        active: true,
      });

      expect(paymentMethodRepository.create).toHaveBeenCalledTimes(1);
      const created = paymentMethodRepository.create.mock
        .calls[0][0] as PaymentMethod;
      expect(created.name).toBe('Pix');
      expect(created.code).toBe('pix');
      expect(created.establishmentId).toEqual(collaborator.establishmentId);
      expect(result).toEqual(created.toJSON());
    });
  });

  describe('activation-toggle mode (id given)', () => {
    it('should throw NotFoundError when the payment method does not belong to the establishment', async () => {
      paymentMethodRepository.findById.mockResolvedValueOnce(null);

      await expect(
        sut.execute({ id: Id.ensure().value, active: false }),
      ).rejects.toThrow(
        new NotFoundError(PaymentMethodErrorCodeApp.PAYMENT_METHOD_NOT_FOUND),
      );

      expect(paymentMethodRepository.update).not.toHaveBeenCalled();
    });

    it('should toggle activation on an existing payment method', async () => {
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      const paymentMethod = PaymentMethod.create({
        establishmentId: collaborator.establishmentId,
        name: 'Dinheiro',
        createdBy: Id.ensure(),
      });
      paymentMethodRepository.findById.mockResolvedValueOnce(paymentMethod);

      const result = await sut.execute({
        id: paymentMethod.id.value,
        active: false,
      });

      expect(paymentMethod.active).toBe(false);
      expect(paymentMethodRepository.update).toHaveBeenCalledWith(
        paymentMethod,
      );
      expect(result).toEqual(paymentMethod.toJSON());
    });
  });
});
