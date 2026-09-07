import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { CustomerRefreshTokenUseCase } from '@/core/customer/profile/application/usecases/refresh/customer-refresh-token.usecase';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';

describe('CustomerRefreshTokenUseCase unit tests', () => {
  let sut: CustomerRefreshTokenUseCase;
  let authService: jest.Mocked<AuthService>;
  let authTokenService: jest.Mocked<CustomerAuthTokenService>;

  beforeEach(() => {
    jest.clearAllMocks();

    authService = {
      refresh: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    authTokenService = {
      setTokensInCookies: jest.fn(),
      clearTokensCookies: jest.fn(),
    } as unknown as jest.Mocked<CustomerAuthTokenService>;

    sut = new CustomerRefreshTokenUseCase(authService, authTokenService);
  });

  it('should set fresh tokens in cookies when the refresh token is valid', async () => {
    authService.refresh.mockResolvedValueOnce({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    await sut.execute({ refreshToken: 'valid-refresh-token' });

    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'new-access-token',
      'new-refresh-token',
    );
    expect(authTokenService.clearTokensCookies).not.toHaveBeenCalled();
  });

  // The optimistic customer_session cookie (read by Server Components to
  // render cart/favorites without a round trip) has a longer lifetime than
  // the access token. If a failed refresh didn't clear it, it would keep
  // claiming the customer is logged in on every later page load even
  // though the session is actually dead.
  it('should clear the stale auth cookies when the refresh token is rejected', async () => {
    authService.refresh.mockRejectedValueOnce(new Error('invalid_grant'));

    await expect(
      sut.execute({ refreshToken: 'expired-refresh-token' }),
    ).rejects.toThrow(
      new UnauthorizedError(CustomerErrorCodeApp.INVALID_REFRESH_TOKEN),
    );

    expect(authTokenService.clearTokensCookies).toHaveBeenCalledTimes(1);
    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });
});
