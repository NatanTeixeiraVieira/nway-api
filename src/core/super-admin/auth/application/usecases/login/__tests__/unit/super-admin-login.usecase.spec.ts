import { SuperAdminErrorCode } from '@/core/super-admin/auth/application/errors/code/super-admin-error-code-app';
import { SuperAdminAuthTokenService } from '@/core/super-admin/auth/application/services/auth-tokens.service';
import { SuperAdminLoginUseCase } from '@/core/super-admin/auth/application/usecases/login/super-admin-login.usecase';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { JwtService } from '@nestjs/jwt';

describe('SuperAdminLoginUseCase unit tests', () => {
  let sut: SuperAdminLoginUseCase;
  let authService: jest.Mocked<AuthService>;
  let authTokenService: jest.Mocked<SuperAdminAuthTokenService>;
  let jwtService: jest.Mocked<JwtService>;
  let envConfigService: jest.Mocked<EnvConfigService>;

  const input = { email: 'superadmin@nway.com', password: 'strong-password' };

  beforeEach(() => {
    jest.clearAllMocks();

    authService = {
      login: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    authTokenService = {
      setTokensInCookies: jest.fn(),
    } as unknown as jest.Mocked<SuperAdminAuthTokenService>;

    jwtService = {
      verify: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    envConfigService = {
      getSuperAdminJwtPublicKey: jest.fn().mockReturnValue('super-admin-key'),
    } as unknown as jest.Mocked<EnvConfigService>;

    sut = new SuperAdminLoginUseCase(
      authService,
      authTokenService,
      jwtService,
      envConfigService,
    );
  });

  it('should set the cookies when Keycloak login succeeds and the token carries the super-admin role', async () => {
    authService.login.mockResolvedValueOnce({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
    jwtService.verify.mockReturnValueOnce({
      sub: '1',
      email: input.email,
      realm_access: { roles: ['super-admin'] },
    });

    await sut.execute(input);

    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'access-token',
      'refresh-token',
    );
  });

  it('should reject with a generic error and never set cookies when the token lacks the super-admin role', async () => {
    authService.login.mockResolvedValueOnce({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
    jwtService.verify.mockReturnValueOnce({
      sub: '1',
      email: input.email,
      realm_access: { roles: [] },
    });

    await expect(sut.execute(input)).rejects.toThrow(
      new UnauthorizedError(SuperAdminErrorCode.INVALID_EMAIL_OR_PASSWORD),
    );
    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should reject wrong credentials with the exact same message as the missing-role case, so the response cannot distinguish them', async () => {
    authService.login.mockRejectedValueOnce(new Error('invalid_grant'));

    let wrongPasswordMessage = '';
    try {
      await sut.execute(input);
    } catch (error) {
      wrongPasswordMessage = (error as Error).message;
    }

    authService.login.mockResolvedValueOnce({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
    jwtService.verify.mockReturnValueOnce({
      sub: '1',
      email: input.email,
      realm_access: { roles: [] },
    });

    let missingRoleMessage = '';
    try {
      await sut.execute(input);
    } catch (error) {
      missingRoleMessage = (error as Error).message;
    }

    expect(wrongPasswordMessage).toBe(
      SuperAdminErrorCode.INVALID_EMAIL_OR_PASSWORD,
    );
    expect(wrongPasswordMessage).toBe(missingRoleMessage);
    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should reject with the same generic error, without leaking details, when Keycloak is unreachable', async () => {
    authService.login.mockRejectedValueOnce(
      new Error('connect ECONNREFUSED 127.0.0.1:8080'),
    );

    await expect(sut.execute(input)).rejects.toThrow(
      new UnauthorizedError(SuperAdminErrorCode.INVALID_EMAIL_OR_PASSWORD),
    );
    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should resolve independently for concurrent logins of the same super-admin, since no local session state is shared', async () => {
    authService.login
      .mockResolvedValueOnce({
        accessToken: 'access-token-1',
        refreshToken: 'refresh-token-1',
      })
      .mockResolvedValueOnce({
        accessToken: 'access-token-2',
        refreshToken: 'refresh-token-2',
      });
    jwtService.verify.mockReturnValue({
      sub: '1',
      email: input.email,
      realm_access: { roles: ['super-admin'] },
    });

    await expect(
      Promise.all([sut.execute(input), sut.execute(input)]),
    ).resolves.toEqual([undefined, undefined]);

    expect(authTokenService.setTokensInCookies).toHaveBeenCalledTimes(2);
    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'access-token-1',
      'refresh-token-1',
    );
    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'access-token-2',
      'refresh-token-2',
    );
  });
});
