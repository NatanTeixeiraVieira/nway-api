import { SuperAdminAuthTokenService } from '@/core/super-admin/auth/application/services/auth-tokens.service';
import { SuperAdminLogoutUseCase } from '@/core/super-admin/auth/application/usecases/logout/super-admin-logout.usecase';
import { AuthService } from '@/shared/application/auth/services/auth.service';

describe('SuperAdminLogoutUseCase unit tests', () => {
  let sut: SuperAdminLogoutUseCase;
  let authService: jest.Mocked<AuthService>;
  let authTokenService: jest.Mocked<SuperAdminAuthTokenService>;

  beforeEach(() => {
    authService = {
      endSession: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    authTokenService = {
      clearTokensCookies: jest.fn(),
    } as unknown as jest.Mocked<SuperAdminAuthTokenService>;

    sut = new SuperAdminLogoutUseCase(authService, authTokenService);
  });

  it('should end the Keycloak session and clear the cookies on the happy path', async () => {
    authService.endSession.mockResolvedValueOnce(undefined);

    await sut.execute({ refreshToken: 'a-refresh-token' });

    expect(authService.endSession).toHaveBeenCalledWith('a-refresh-token');
    expect(authTokenService.clearTokensCookies).toHaveBeenCalledTimes(1);
  });

  it('should still clear the cookies and not throw when Keycloak is unreachable at logout time', async () => {
    authService.endSession.mockRejectedValueOnce(new Error('ECONNREFUSED'));

    await expect(
      sut.execute({ refreshToken: 'a-refresh-token' }),
    ).resolves.toBeUndefined();
    expect(authTokenService.clearTokensCookies).toHaveBeenCalledTimes(1);
  });

  it('should skip calling Keycloak and still clear cookies when there is no refresh token cookie', async () => {
    await sut.execute({ refreshToken: '' });

    expect(authService.endSession).not.toHaveBeenCalled();
    expect(authTokenService.clearTokensCookies).toHaveBeenCalledTimes(1);
  });
});
