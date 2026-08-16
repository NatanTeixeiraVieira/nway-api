import { CancelOrdersBySuspensionService } from '@/core/order/order/application/services/cancel-orders-by-suspension.service';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { DeactivateEstablishmentUseCase } from '@/core/super-admin/establishment/application/usecases/deactivate-establishment/deactivate-establishment.usecase';
import { EstablishmentSuspension } from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { MailService } from '@/shared/application/services/mail.service';
import { PaymentService } from '@/shared/application/services/payment.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('DeactivateEstablishmentUseCase unit tests', () => {
  let sut: DeactivateEstablishmentUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let establishmentSuspensionRepository: jest.Mocked<EstablishmentSuspensionRepository>;
  let findEstablishmentAdminEmailService: jest.Mocked<FindEstablishmentAdminEmailService>;
  let cancelOrdersBySuspensionService: jest.Mocked<CancelOrdersBySuspensionService>;
  let paymentService: jest.Mocked<PaymentService>;
  let mailService: jest.Mocked<MailService>;

  const activeProps = {
    active: true,
    payer: new Payer({ name: 'Payer', email: new Email('payer@nway.com') }),
    nextDueDate: new Date(Date.now() + 30 * 86_400_000),
    subscriptionId: 'sub_123',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    establishmentRepository = {
      findById: jest
        .fn()
        .mockResolvedValue(
          EstablishmentDataBuilder({ id: Id.ensure().value, ...activeProps }),
        ),
      create: jest.fn(),
      update: jest.fn(),
      tryDeactivate: jest.fn().mockResolvedValue(true),
      tryRemoveSuspension: jest.fn().mockResolvedValue(false),
      tryStartReactivation: jest.fn(),
      tryConsumeReactivationToken: jest.fn(),
      tryCompleteReactivation: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    establishmentSuspensionRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findOpenByEstablishmentId: jest.fn().mockResolvedValue(null),
    } as unknown as jest.Mocked<EstablishmentSuspensionRepository>;

    findEstablishmentAdminEmailService = {
      find: jest.fn().mockResolvedValue('admin@establishment.com'),
    } as unknown as jest.Mocked<FindEstablishmentAdminEmailService>;

    cancelOrdersBySuspensionService = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<CancelOrdersBySuspensionService>;

    paymentService = {
      cancelSubscription: jest.fn(),
    } as unknown as jest.Mocked<PaymentService>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    sut = new DeactivateEstablishmentUseCase(
      uow,
      establishmentRepository,
      establishmentSuspensionRepository,
      findEstablishmentAdminEmailService,
      cancelOrdersBySuspensionService,
      paymentService,
      mailService,
    );
  });

  it('should deactivate the establishment, record history, email the admin, cancel orders and cancel the Stripe subscription immediately', async () => {
    await sut.execute({
      establishmentId: Id.ensure().value,
      reason: 'Fraudulent activity confirmed',
    });

    expect(establishmentRepository.tryDeactivate).toHaveBeenCalledTimes(1);
    expect(establishmentSuspensionRepository.create).toHaveBeenCalledTimes(1);
    expect(mailService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'admin@establishment.com' }),
    );
    expect(cancelOrdersBySuspensionService.execute).toHaveBeenCalledWith(
      expect.anything(),
      'Estabelecimento desativado pela plataforma.',
    );
    expect(paymentService.cancelSubscription).toHaveBeenCalledWith({
      subscriptionId: 'sub_123',
      immediately: true,
    });
  });

  it('should throw NotFoundError when the establishment does not exist', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ establishmentId: Id.ensure().value, reason: 'Fraud' }),
    ).rejects.toThrow(NotFoundError);

    expect(establishmentSuspensionRepository.create).not.toHaveBeenCalled();
  });

  it('should reject deactivating an establishment that is already deactivated, without touching the repository', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({ ...activeProps, deactivatedAt: new Date() }),
    );

    await expect(
      sut.execute({ establishmentId: Id.ensure().value, reason: 'Fraud' }),
    ).rejects.toThrow(EntityValidationError);

    expect(establishmentRepository.tryDeactivate).not.toHaveBeenCalled();
    expect(establishmentSuspensionRepository.create).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when a concurrent request already deactivated it (lost race)', async () => {
    establishmentRepository.tryDeactivate.mockResolvedValueOnce(false);

    await expect(
      sut.execute({ establishmentId: Id.ensure().value, reason: 'Fraud' }),
    ).rejects.toThrow(
      new ConflictError(EstablishmentErrorCode.ALREADY_DEACTIVATED),
    );

    expect(establishmentSuspensionRepository.create).not.toHaveBeenCalled();
  });

  it('should close the open suspension history row and clear suspension fields when deactivating a currently-suspended establishment, so the RF030 auto-expire cron never picks it up again', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        ...activeProps,
        suspendedAt: new Date(),
        suspensionExpiresAt: new Date(Date.now() + 86_400_000),
      }),
    );

    const openSuspension = EstablishmentSuspension.create({
      establishmentId: Id.ensure(),
      expiresAt: new Date(Date.now() + 86_400_000),
      suspensionReason: 'Previous suspension',
    });
    establishmentSuspensionRepository.findOpenByEstablishmentId.mockResolvedValueOnce(
      openSuspension,
    );

    await sut.execute({
      establishmentId: Id.ensure().value,
      reason: 'Fraud',
    });

    expect(establishmentRepository.tryRemoveSuspension).toHaveBeenCalledTimes(
      1,
    );
    expect(
      establishmentSuspensionRepository.findOpenByEstablishmentId,
    ).toHaveBeenCalledWith(expect.anything(), 'suspension');
    expect(establishmentSuspensionRepository.update).toHaveBeenCalledWith(
      expect.objectContaining({ reactivatedAt: expect.any(Date) }),
    );
  });
});
