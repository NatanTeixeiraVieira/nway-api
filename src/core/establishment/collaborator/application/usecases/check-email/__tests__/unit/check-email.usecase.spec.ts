import { CollaboratorOutputMapper } from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { CheckEmailUseCase } from '@/core/establishment/collaborator/application/usecases/check-email/check-email.usecase';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

describe('CheckEmailUseCase unit tests', () => {
  let sut: CheckEmailUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let collaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let collaboratorOutputMapper: { toOutput: jest.Mock };
  let authService: jest.Mocked<AuthService>;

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

    collaboratorOutputMapper = {
      toOutput: jest.fn((collaborator) => collaborator.toJSON()),
    };

    authService = {
      checkEmail: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    sut = new CheckEmailUseCase(
      uow,
      collaboratorRepository,
      collaboratorOutputMapper as unknown as CollaboratorOutputMapper,
      authService,
    );
  });

  it('should throw NotFoundError when no collaborator exists for the given email', async () => {
    collaboratorRepository.findByEmail.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ email: 'missing@example.com', checkEmailCode: '123456' }),
    ).rejects.toThrow(
      new NotFoundError(CollaboratorErrorCode.COLLABORATOR_NOT_FOUND),
    );

    expect(authService.checkEmail).not.toHaveBeenCalled();
  });

  it('should throw EntityValidationError when the verification code is wrong', async () => {
    const collaborator = CollaboratorDataBuilder({
      verifyEmailCode: '123456',
      verifyEmailCodeCreatedAt: new Date(),
    });
    collaboratorRepository.findByEmail.mockResolvedValueOnce(collaborator);

    await expect(
      sut.execute({
        email: 'collaborator@example.com',
        checkEmailCode: 'wrong-code',
      }),
    ).rejects.toThrow(EntityValidationError);

    // The failed attempt is persisted on purpose - it is what makes the
    // code un-guessable. What must not happen is the email being confirmed.
    expect(collaboratorRepository.update).toHaveBeenCalledTimes(1);
    expect(collaborator.verifyEmailCodeAttempts).toBe(1);
    expect(authService.checkEmail).not.toHaveBeenCalled();
  });

  it('should confirm the email and sync the auth provider when the code matches and is still valid', async () => {
    const collaborator = CollaboratorDataBuilder({
      verifyEmailCode: '123456',
      verifyEmailCodeCreatedAt: new Date(),
    });
    collaboratorRepository.findByEmail.mockResolvedValueOnce(collaborator);

    const result = await sut.execute({
      email: 'collaborator@example.com',
      checkEmailCode: '123456',
    });

    expect(collaborator.emailVerified).not.toBeNull();
    expect(collaboratorRepository.update).toHaveBeenCalledWith(collaborator);
    expect(authService.checkEmail).toHaveBeenCalledWith(
      'collaborator@example.com',
    );
    expect(result).toEqual(collaborator.toJSON());
  });
});
