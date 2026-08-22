import { ForgotPasswordUseCase } from '@/core/establishment/collaborator/application/usecases/forgot-password/forgot-password.usecase';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

describe('ForgotPasswordUseCase unit tests', () => {
  let sut: ForgotPasswordUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let collaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let mailService: jest.Mocked<MailService>;
  let envConfigService: jest.Mocked<EnvConfigService>;

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    collaboratorRepository = {
      findByEmail: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<CollaboratorRepository>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    envConfigService = {
      getOrigin: jest.fn().mockReturnValue('https://nway.com'),
    } as unknown as jest.Mocked<EnvConfigService>;

    sut = new ForgotPasswordUseCase(
      uow,
      collaboratorRepository,
      mailService,
      envConfigService,
    );
  });

  // The whole point of this flow: the caller must not be able to tell an
  // unknown email apart from a known one, so nothing should happen when the
  // collaborator does not exist.
  it('should resolve silently and do nothing when the email does not exist', async () => {
    collaboratorRepository.findByEmail.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ email: 'unknown@example.com' }),
    ).resolves.toBeUndefined();

    expect(collaboratorRepository.update).not.toHaveBeenCalled();
    expect(mailService.sendMail).not.toHaveBeenCalled();
  });

  it('should generate a reset token, persist it and send the reset email when the collaborator exists', async () => {
    const collaborator = CollaboratorDataBuilder({
      resetPasswordToken: null,
      resetPasswordTokenCreatedAt: null,
    });
    collaboratorRepository.findByEmail.mockResolvedValueOnce(collaborator);

    await sut.execute({ email: 'collaborator@example.com' });

    expect(collaborator.resetPasswordToken).not.toBeNull();
    expect(collaborator.resetPasswordTokenCreatedAt).not.toBeNull();
    expect(collaboratorRepository.update).toHaveBeenCalledWith(collaborator);
    expect(mailService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'collaborator@example.com',
        content: expect.stringContaining(collaborator.resetPasswordToken!),
      }),
    );
  });

  it('should not fail the request when sending the email throws', async () => {
    const collaborator = CollaboratorDataBuilder({
      resetPasswordToken: null,
      resetPasswordTokenCreatedAt: null,
    });
    collaboratorRepository.findByEmail.mockResolvedValueOnce(collaborator);
    mailService.sendMail.mockRejectedValueOnce(new Error('smtp down'));

    await expect(
      sut.execute({ email: 'collaborator@example.com' }),
    ).resolves.toBeUndefined();

    expect(collaboratorRepository.update).toHaveBeenCalledWith(collaborator);
  });
});
