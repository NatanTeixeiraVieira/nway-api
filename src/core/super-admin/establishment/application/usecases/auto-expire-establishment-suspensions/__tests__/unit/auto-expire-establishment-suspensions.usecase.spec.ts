import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { AutoExpireEstablishmentSuspensionsUseCase } from '@/core/super-admin/establishment/application/usecases/auto-expire-establishment-suspensions/auto-expire-establishment-suspensions.usecase';
import { EstablishmentSuspension } from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('AutoExpireEstablishmentSuspensionsUseCase unit tests', () => {
  let sut: AutoExpireEstablishmentSuspensionsUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let establishmentSuspensionRepository: jest.Mocked<EstablishmentSuspensionRepository>;
  let findEstablishmentAdminEmailService: jest.Mocked<FindEstablishmentAdminEmailService>;
  let mailService: jest.Mocked<MailService>;

  const establishmentIdA = Id.ensure();
  const establishmentIdB = Id.ensure();

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    establishmentRepository = {
      findById: jest.fn((id: Id) =>
        Promise.resolve(
          EstablishmentDataBuilder({
            id: id.value,
            name: id.equals(establishmentIdA)
              ? 'Establishment A'
              : 'Establishment B',
          }),
        ),
      ),
      create: jest.fn(),
      update: jest.fn(),
      trySuspend: jest.fn(),
      tryRemoveSuspension: jest.fn(),
      tryExpireDueSuspensions: jest
        .fn()
        .mockResolvedValue([
          { establishmentId: establishmentIdA },
          { establishmentId: establishmentIdB },
        ]),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    establishmentSuspensionRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findOpenByEstablishmentId: jest.fn((id: Id) =>
        Promise.resolve(
          EstablishmentSuspension.create({
            establishmentId: id,
            expiresAt: new Date(),
            suspensionReason: 'Fraud report',
          }),
        ),
      ),
    } as unknown as jest.Mocked<EstablishmentSuspensionRepository>;

    findEstablishmentAdminEmailService = {
      find: jest.fn().mockResolvedValue('admin@establishment.com'),
    } as unknown as jest.Mocked<FindEstablishmentAdminEmailService>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    sut = new AutoExpireEstablishmentSuspensionsUseCase(
      uow,
      establishmentRepository,
      establishmentSuspensionRepository,
      findEstablishmentAdminEmailService,
      mailService,
    );
  });

  it('should only process establishments returned by the atomic claim, marking each suspension as auto-expired and emailing each admin', async () => {
    await sut.execute();

    expect(establishmentSuspensionRepository.update).toHaveBeenCalledTimes(2);
    for (const [suspension] of establishmentSuspensionRepository.update.mock
      .calls) {
      expect(suspension.autoExpired).toBe(true);
      expect(suspension.reactivatedAt).not.toBeNull();
    }
    expect(mailService.sendMail).toHaveBeenCalledTimes(2);
  });

  it('should not process an establishment excluded from the atomic claim (e.g. already reactivated manually)', async () => {
    establishmentRepository.tryExpireDueSuspensions.mockResolvedValueOnce([
      { establishmentId: establishmentIdA },
    ]);

    await sut.execute();

    expect(establishmentSuspensionRepository.update).toHaveBeenCalledTimes(1);
    expect(mailService.sendMail).toHaveBeenCalledTimes(1);
  });

  it('should not let one establishment failing to send an email stop the others from being notified', async () => {
    mailService.sendMail
      .mockRejectedValueOnce(new Error('SMTP down'))
      .mockResolvedValueOnce(undefined);

    await expect(sut.execute()).resolves.not.toThrow();

    expect(mailService.sendMail).toHaveBeenCalledTimes(2);
  });
});
