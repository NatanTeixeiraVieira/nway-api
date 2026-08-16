import { SuperAdminErrorCode } from '@/core/super-admin/auth/application/errors/code/super-admin-error-code-app';
import { SuperAdminAuthTokenService } from '@/core/super-admin/auth/application/services/auth-tokens.service';
import { SuperAdminRefreshTokenUseCase } from '@/core/super-admin/auth/application/usecases/refresh/super-admin-refresh-token.usecase';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';

describe('SuperAdminRefreshTokenUseCase unit tests', () => {
  let sut: SuperAdminRefreshTokenUseCase;
  let authService: jest.Mocked<AuthService>;
  let authTokenService: jest.Mocked<SuperAdminAuthTokenService>;

  beforeEach(() => {
    authService = {
      refresh: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    authTokenService = {
      setTokensInCookies: jest.fn(),
    } as unknown as jest.Mocked<SuperAdminAuthTokenService>;

    sut = new SuperAdminRefreshTokenUseCase(authService, authTokenService);
  });

  it('should set the new cookies when Keycloak accepts the refresh token', async () => {
    authService.refresh.mockResolvedValueOnce({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    await sut.execute({ refreshToken: 'old-refresh-token' });

    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'new-access-token',
      'new-refresh-token',
    );
  });

  it('should throw UnauthorizedError when Keycloak rejects the refresh token', async () => {
    authService.refresh.mockRejectedValueOnce(new Error('invalid_grant'));

    await expect(
      sut.execute({ refreshToken: 'expired-refresh-token' }),
    ).rejects.toThrow(
      new UnauthorizedError(SuperAdminErrorCode.INVALID_REFRESH_TOKEN),
    );
    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });
});
