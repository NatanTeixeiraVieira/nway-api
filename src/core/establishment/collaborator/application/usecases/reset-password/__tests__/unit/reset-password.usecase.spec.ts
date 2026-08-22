import { ResetPasswordUseCase } from '@/core/establishment/collaborator/application/usecases/reset-password/reset-password.usecase';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ResetPasswordUseCase unit tests', () => {
  let sut: ResetPasswordUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let collaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let authService: jest.Mocked<AuthService>;

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    collaboratorRepository = {
      findByIdUnscoped: jest.fn(),
      update: jest.fn(),
      tryConsumePasswordResetToken: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<CollaboratorRepository>;

    authService = {
      resetPassword: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    sut = new ResetPasswordUseCase(uow, collaboratorRepository, authService);
  });

  it('should throw NotFoundError when no collaborator exists for the given id', async () => {
    collaboratorRepository.findByIdUnscoped.mockResolvedValueOnce(null);

    await expect(
      sut.execute({
        id: Id.ensure().value,
        token: 'valid-token',
        password: 'new-password',
      }),
    ).rejects.toThrow(NotFoundError);

    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('should reject an expired token without consuming it or calling the auth provider', async () => {
    const collaborator = CollaboratorDataBuilder({
      resetPasswordToken: 'valid-token',
      resetPasswordTokenCreatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    });
    collaboratorRepository.findByIdUnscoped.mockResolvedValueOnce(collaborator);

    await expect(
      sut.execute({
        id: collaborator.id.value,
        token: 'valid-token',
        password: 'new-password',
      }),
    ).rejects.toThrow(EntityValidationError);

    expect(
      collaboratorRepository.tryConsumePasswordResetToken,
    ).not.toHaveBeenCalled();
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the token was already consumed by a concurrent/prior request', async () => {
    const collaborator = CollaboratorDataBuilder({
      resetPasswordToken: 'valid-token',
      resetPasswordTokenCreatedAt: new Date(),
    });
    collaboratorRepository.findByIdUnscoped.mockResolvedValueOnce(collaborator);
    collaboratorRepository.tryConsumePasswordResetToken.mockResolvedValueOnce(
      false,
    );

    await expect(
      sut.execute({
        id: collaborator.id.value,
        token: 'valid-token',
        password: 'new-password',
      }),
    ).rejects.toThrow(
      new ConflictError(
        CollaboratorErrorCode.RESET_PASSWORD_TOKEN_INVALID_OR_EXPIRED,
      ),
    );

    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('should reset the password on the auth provider when the token is valid', async () => {
    const collaborator = CollaboratorDataBuilder({
      resetPasswordToken: 'valid-token',
      resetPasswordTokenCreatedAt: new Date(),
    });
    collaboratorRepository.findByIdUnscoped.mockResolvedValueOnce(collaborator);

    await sut.execute({
      id: collaborator.id.value,
      token: 'valid-token',
      password: 'new-password',
    });

    expect(collaboratorRepository.update).toHaveBeenCalledWith(collaborator);
    expect(authService.resetPassword).toHaveBeenCalledWith(
      collaborator.email.value,
      'new-password',
    );
  });
});
