import { AuthTokenService } from '@/core/establishment/collaborator/application/services/auth-tokens.service';
import { CollaboratorRefreshTokenUseCase } from '@/core/establishment/collaborator/application/usecases/refresh/collaborator-refresh-token.usecase';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';

describe('CollaboratorRefreshTokenUseCase unit tests', () => {
  let sut: CollaboratorRefreshTokenUseCase;
  let authService: jest.Mocked<AuthService>;
  let authTokenService: jest.Mocked<AuthTokenService>;

  beforeEach(() => {
    authService = {
      refresh: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    authTokenService = {
      setTokensInCookies: jest.fn(),
    } as unknown as jest.Mocked<AuthTokenService>;

    sut = new CollaboratorRefreshTokenUseCase(authService, authTokenService);
  });

  it('should set cookies with the new tokens on success', async () => {
    authService.refresh.mockResolvedValueOnce({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    await sut.execute({ refreshToken: 'valid-refresh-token' });

    expect(authTokenService.setTokensInCookies).toHaveBeenCalledTimes(1);
    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'new-access-token',
      'new-refresh-token',
    );
  });

  it('should throw UnauthorizedError when authService.refresh fails', async () => {
    authService.refresh.mockRejectedValueOnce(new Error('token expired'));

    await expect(
      sut.execute({ refreshToken: 'invalid-token' }),
    ).rejects.toThrow(
      new UnauthorizedError(CollaboratorErrorCode.INVALID_REFRESH_TOKEN),
    );
  });

  it('should not set cookies when authService.refresh fails', async () => {
    authService.refresh.mockRejectedValueOnce(new Error());

    await expect(
      sut.execute({ refreshToken: 'invalid-token' }),
    ).rejects.toThrow();

    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should pass the new refreshToken to setTokensInCookies', async () => {
    authService.refresh.mockResolvedValueOnce({
      accessToken: 'access-token',
      refreshToken: 'rotated-refresh-token',
    });

    await sut.execute({ refreshToken: 'original-refresh-token' });

    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'access-token',
      'rotated-refresh-token',
    );
  });
});
