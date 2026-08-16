import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { RemoveEstablishmentSuspensionUseCase } from '@/core/super-admin/establishment/application/usecases/remove-establishment-suspension/remove-establishment-suspension.usecase';
import { EstablishmentSuspension } from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('RemoveEstablishmentSuspensionUseCase unit tests', () => {
  let sut: RemoveEstablishmentSuspensionUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let establishmentSuspensionRepository: jest.Mocked<EstablishmentSuspensionRepository>;
  let findEstablishmentAdminEmailService: jest.Mocked<FindEstablishmentAdminEmailService>;
  let mailService: jest.Mocked<MailService>;

  const establishmentId = Id.ensure();

  const activeSuspendedProps = {
    active: true,
    payer: new Payer({ name: 'Payer', email: new Email('payer@nway.com') }),
    nextDueDate: new Date(Date.now() + 30 * 86_400_000),
    suspendedAt: new Date(),
    suspensionExpiresAt: new Date(Date.now() + 86_400_000),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    establishmentRepository = {
      findById: jest.fn().mockResolvedValue(
        EstablishmentDataBuilder({
          id: establishmentId.value,
          ...activeSuspendedProps,
        }),
      ),
      create: jest.fn(),
      update: jest.fn(),
      trySuspend: jest.fn(),
      tryRemoveSuspension: jest.fn().mockResolvedValue(true),
      tryExpireDueSuspensions: jest.fn(),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    establishmentSuspensionRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findOpenByEstablishmentId: jest.fn().mockResolvedValue(
        EstablishmentSuspension.create({
          establishmentId,
          expiresAt: activeSuspendedProps.suspensionExpiresAt,
          suspensionReason: 'Fraud report',
        }),
      ),
    } as unknown as jest.Mocked<EstablishmentSuspensionRepository>;

    findEstablishmentAdminEmailService = {
      find: jest.fn().mockResolvedValue('admin@establishment.com'),
    } as unknown as jest.Mocked<FindEstablishmentAdminEmailService>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    sut = new RemoveEstablishmentSuspensionUseCase(
      uow,
      establishmentRepository,
      establishmentSuspensionRepository,
      findEstablishmentAdminEmailService,
      mailService,
    );
  });

  it('should remove the suspension, close the history record and email the admin', async () => {
    await sut.execute({
      establishmentId: establishmentId.value,
      reason: 'Investigation concluded, no wrongdoing found',
    });

    expect(establishmentRepository.tryRemoveSuspension).toHaveBeenCalledTimes(
      1,
    );
    expect(establishmentSuspensionRepository.update).toHaveBeenCalledTimes(1);
    const [updatedSuspension] =
      establishmentSuspensionRepository.update.mock.calls[0];
    expect(updatedSuspension.autoExpired).toBe(false);
    expect(updatedSuspension.reactivationReason).toBe(
      'Investigation concluded, no wrongdoing found',
    );
    expect(mailService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'admin@establishment.com' }),
    );
  });

  it('should throw NotFoundError when the establishment does not exist', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ establishmentId: establishmentId.value, reason: 'x' }),
    ).rejects.toThrow(NotFoundError);
  });

  it('should reject removing a suspension when the establishment is not currently suspended', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        active: true,
        payer: activeSuspendedProps.payer,
        nextDueDate: activeSuspendedProps.nextDueDate,
      }),
    );

    await expect(
      sut.execute({ establishmentId: establishmentId.value, reason: 'x' }),
    ).rejects.toThrow(EntityValidationError);

    expect(establishmentRepository.tryRemoveSuspension).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the auto-expire job already reactivated it first (lost race)', async () => {
    establishmentRepository.tryRemoveSuspension.mockResolvedValueOnce(false);

    await expect(
      sut.execute({ establishmentId: establishmentId.value, reason: 'x' }),
    ).rejects.toThrow(new ConflictError(EstablishmentErrorCode.NOT_SUSPENDED));

    expect(establishmentSuspensionRepository.update).not.toHaveBeenCalled();
  });
});
