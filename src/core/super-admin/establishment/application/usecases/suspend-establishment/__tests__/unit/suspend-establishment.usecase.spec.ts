import { CancelOrdersBySuspensionService } from '@/core/order/order/application/services/cancel-orders-by-suspension.service';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { SuspendEstablishmentUseCase } from '@/core/super-admin/establishment/application/usecases/suspend-establishment/suspend-establishment.usecase';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('SuspendEstablishmentUseCase unit tests', () => {
  let sut: SuspendEstablishmentUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let establishmentSuspensionRepository: jest.Mocked<EstablishmentSuspensionRepository>;
  let findEstablishmentAdminEmailService: jest.Mocked<FindEstablishmentAdminEmailService>;
  let cancelOrdersBySuspensionService: jest.Mocked<CancelOrdersBySuspensionService>;
  let mailService: jest.Mocked<MailService>;

  const activeProps = {
    active: true,
    payer: new Payer({ name: 'Payer', email: new Email('payer@nway.com') }),
    nextDueDate: new Date(Date.now() + 30 * 86_400_000),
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
      trySuspend: jest.fn().mockResolvedValue(true),
      tryRemoveSuspension: jest.fn(),
      tryExpireDueSuspensions: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    establishmentSuspensionRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findOpenByEstablishmentId: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentSuspensionRepository>;

    findEstablishmentAdminEmailService = {
      find: jest.fn().mockResolvedValue('admin@establishment.com'),
    } as unknown as jest.Mocked<FindEstablishmentAdminEmailService>;

    cancelOrdersBySuspensionService = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<CancelOrdersBySuspensionService>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    sut = new SuspendEstablishmentUseCase(
      uow,
      establishmentRepository,
      establishmentSuspensionRepository,
      findEstablishmentAdminEmailService,
      cancelOrdersBySuspensionService,
      mailService,
    );
  });

  it('should suspend the establishment, record history, email the admin and cancel active orders', async () => {
    await sut.execute({
      establishmentId: Id.ensure().value,
      durationInDays: 7,
      reason: 'Fraud report under investigation',
    });

    expect(establishmentRepository.trySuspend).toHaveBeenCalledTimes(1);
    expect(establishmentSuspensionRepository.create).toHaveBeenCalledTimes(1);
    expect(mailService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'admin@establishment.com' }),
    );
    expect(cancelOrdersBySuspensionService.execute).toHaveBeenCalledTimes(1);
  });

  it('should throw NotFoundError when the establishment does not exist', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({
        establishmentId: Id.ensure().value,
        durationInDays: 7,
        reason: 'Fraud report',
      }),
    ).rejects.toThrow(NotFoundError);

    expect(establishmentSuspensionRepository.create).not.toHaveBeenCalled();
  });

  it('should reject suspending an establishment that is already suspended, without touching the repository', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        ...activeProps,
        suspendedAt: new Date(),
        suspensionExpiresAt: new Date(Date.now() + 86_400_000),
      }),
    );

    await expect(
      sut.execute({
        establishmentId: Id.ensure().value,
        durationInDays: 7,
        reason: 'Fraud report',
      }),
    ).rejects.toThrow(EntityValidationError);

    expect(establishmentRepository.trySuspend).not.toHaveBeenCalled();
    expect(establishmentSuspensionRepository.create).not.toHaveBeenCalled();
  });

  it('should throw ConflictError and not create a history record when a concurrent request already suspended it (lost race)', async () => {
    establishmentRepository.trySuspend.mockResolvedValueOnce(false);

    await expect(
      sut.execute({
        establishmentId: Id.ensure().value,
        durationInDays: 7,
        reason: 'Fraud report',
      }),
    ).rejects.toThrow(
      new ConflictError(EstablishmentErrorCode.ALREADY_SUSPENDED),
    );

    expect(establishmentSuspensionRepository.create).not.toHaveBeenCalled();
  });
});
