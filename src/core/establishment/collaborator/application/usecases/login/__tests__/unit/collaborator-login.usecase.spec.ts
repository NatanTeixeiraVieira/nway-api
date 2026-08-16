import { AuthTokenService } from '@/core/establishment/collaborator/application/services/auth-tokens.service';
import { CollaboratorLoginUseCase } from '@/core/establishment/collaborator/application/usecases/login/collaborator-login.usecase';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CollaboratorLoginUseCase unit tests', () => {
  let sut: CollaboratorLoginUseCase;
  let authService: jest.Mocked<AuthService>;
  let collaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let establishmentRepository: jest.Mocked<EstablishmentRepository>;
  let authTokenService: jest.Mocked<AuthTokenService>;

  const establishmentId = Id.ensure();

  const activeEstablishmentProps = {
    id: establishmentId.value,
    active: true,
    payer: new Payer({ name: 'Payer', email: new Email('payer@nway.com') }),
    nextDueDate: new Date(Date.now() + 30 * 86_400_000),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    authService = {
      login: jest
        .fn()
        .mockResolvedValue({ accessToken: 'access', refreshToken: 'refresh' }),
    } as unknown as jest.Mocked<AuthService>;

    collaboratorRepository = {
      findByEmail: jest
        .fn()
        .mockResolvedValue(
          CollaboratorDataBuilder({ establishmentId, active: true }),
        ),
    } as unknown as jest.Mocked<CollaboratorRepository>;

    establishmentRepository = {
      findById: jest
        .fn()
        .mockResolvedValue(EstablishmentDataBuilder(activeEstablishmentProps)),
    } as unknown as jest.Mocked<EstablishmentRepository>;

    authTokenService = {
      setTokensInCookies: jest.fn(),
    } as unknown as jest.Mocked<AuthTokenService>;

    sut = new CollaboratorLoginUseCase(
      authService,
      collaboratorRepository,
      establishmentRepository,
      authTokenService,
    );
  });

  it('should log the collaborator in when credentials are correct and the establishment is not suspended', async () => {
    await sut.execute({
      email: 'collaborator@example.com',
      password: '12345678',
    });

    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'access',
      'refresh',
    );
  });

  it('should reject with a generic error when the collaborator does not exist', async () => {
    collaboratorRepository.findByEmail.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ email: 'nobody@example.com', password: '12345678' }),
    ).rejects.toThrow(
      new UnauthorizedError(CollaboratorErrorCode.INVALID_EMAIL_OR_PASSWORD),
    );

    expect(authService.login).not.toHaveBeenCalled();
    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should reject with a generic error when the password is wrong', async () => {
    authService.login.mockRejectedValueOnce(new Error('invalid_grant'));

    await expect(
      sut.execute({ email: 'collaborator@example.com', password: 'wrong' }),
    ).rejects.toThrow(
      new UnauthorizedError(CollaboratorErrorCode.INVALID_EMAIL_OR_PASSWORD),
    );

    expect(establishmentRepository.findById).not.toHaveBeenCalled();
    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should reject with a distinct error and not issue tokens when the password is correct but the establishment is suspended', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        ...activeEstablishmentProps,
        suspendedAt: new Date(),
        suspensionExpiresAt: new Date(Date.now() + 86_400_000),
      }),
    );

    await expect(
      sut.execute({ email: 'collaborator@example.com', password: '12345678' }),
    ).rejects.toThrow(
      new UnauthorizedError(
        CollaboratorErrorCode.COLLABORATOR_ESTABLISHMENT_SUSPENDED,
      ),
    );

    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should reject with a distinct error and not issue tokens when the password is correct but the establishment is deactivated', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        ...activeEstablishmentProps,
        deactivatedAt: new Date(),
      }),
    );

    await expect(
      sut.execute({ email: 'collaborator@example.com', password: '12345678' }),
    ).rejects.toThrow(
      new UnauthorizedError(
        CollaboratorErrorCode.COLLABORATOR_ESTABLISHMENT_DEACTIVATED,
      ),
    );

    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should reject with a distinct error when the password is correct but the establishment is reactivation_pending', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        ...activeEstablishmentProps,
        deactivatedAt: new Date(),
        reactivationRequestedAt: new Date(),
      }),
    );

    await expect(
      sut.execute({ email: 'collaborator@example.com', password: '12345678' }),
    ).rejects.toThrow(
      new UnauthorizedError(
        CollaboratorErrorCode.COLLABORATOR_ESTABLISHMENT_REACTIVATION_PENDING,
      ),
    );

    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should never leak deactivation status when the password is wrong', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        ...activeEstablishmentProps,
        deactivatedAt: new Date(),
      }),
    );
    authService.login.mockRejectedValueOnce(new Error('invalid_grant'));

    await expect(
      sut.execute({ email: 'collaborator@example.com', password: 'wrong' }),
    ).rejects.toThrow(
      new UnauthorizedError(CollaboratorErrorCode.INVALID_EMAIL_OR_PASSWORD),
    );

    expect(establishmentRepository.findById).not.toHaveBeenCalled();
  });

  it('should allow login once the suspension has already expired, even before the reactivation job runs', async () => {
    establishmentRepository.findById.mockResolvedValueOnce(
      EstablishmentDataBuilder({
        ...activeEstablishmentProps,
        suspendedAt: new Date(Date.now() - 172_800_000),
        suspensionExpiresAt: new Date(Date.now() - 86_400_000),
      }),
    );

    await sut.execute({
      email: 'collaborator@example.com',
      password: '12345678',
    });

    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'access',
      'refresh',
    );
  });
});
