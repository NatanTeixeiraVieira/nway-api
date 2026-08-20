import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { SuperAdminGuard } from '@/shared/infra/auth/guards/super-admin.guard';
import { ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

describe('SuperAdminGuard unit tests', () => {
  let sut: SuperAdminGuard;
  let envConfigService: jest.Mocked<EnvConfigService>;
  let jwtService: jest.Mocked<JwtService>;

  const makeContext = (cookies: Record<string, string | undefined>) => {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ cookies }),
      }),
    } as unknown as ExecutionContext;
  };

  beforeEach(() => {
    envConfigService = {
      getSuperAdminJwtPublicKey: jest.fn().mockReturnValue('super-admin-key'),
      getEstablishmentJwtPublicKey: jest
        .fn()
        .mockReturnValue('establishment-key'),
      getCustomerJwtPublicKey: jest.fn().mockReturnValue('customer-key'),
    } as unknown as jest.Mocked<EnvConfigService>;

    jwtService = {
      verify: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    sut = new SuperAdminGuard(envConfigService, jwtService);
  });

  it('should throw UnauthorizedError when no access token cookie is present', async () => {
    const context = makeContext({});

    await expect(sut.canActivate(context)).rejects.toThrow(
      new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN),
    );
    expect(jwtService.verify).not.toHaveBeenCalled();
  });

  it('should verify against the super-admin key only, never the establishment or customer keys', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'valid-token',
    });
    jwtService.verify.mockReturnValueOnce({
      sub: '1',
      email: 'superadmin@nway.com',
      realm_access: { roles: ['super-admin'] },
    });

    await expect(sut.canActivate(context)).resolves.toBe(true);

    expect(jwtService.verify).toHaveBeenCalledTimes(1);
    expect(jwtService.verify).toHaveBeenCalledWith(
      'valid-token',
      expect.objectContaining({
        publicKey: 'super-admin-key',
        algorithms: ['RS256'],
      }),
    );
    expect(
      envConfigService.getEstablishmentJwtPublicKey,
    ).not.toHaveBeenCalled();
    expect(envConfigService.getCustomerJwtPublicKey).not.toHaveBeenCalled();
  });

  // A token minted by the establishment or customer realm is signed with a
  // different key, so it now fails the signature check outright instead of
  // being admitted and judged on a role name alone.
  it('should throw ForbiddenError when a token from another realm is used against a super-admin route', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'establishment-token',
    });
    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid signature');
    });

    await expect(sut.canActivate(context)).rejects.toThrow(
      new ForbiddenError(ErrorCodeApp.FORBIDDEN),
    );
    expect(jwtService.verify).toHaveBeenCalledTimes(1);
  });

  // Same 403 as a missing role, so the caller cannot tell a bad signature
  // from insufficient privileges.
  it('should throw ForbiddenError, not UnauthorizedError, when the signature fails', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'garbage-token',
    });
    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid signature');
    });

    await expect(sut.canActivate(context)).rejects.not.toBeInstanceOf(
      UnauthorizedError,
    );
  });

  it('should throw ForbiddenError when a token carrying another realm issuer somehow verifies', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'cross-realm-token',
    });
    jwtService.verify.mockReturnValueOnce({
      sub: '1',
      email: 'customer@nway.com',
      iss: 'https://auth.nway.com/realms/customer',
      realm_access: { roles: ['super-admin'] },
    });

    await expect(sut.canActivate(context)).rejects.toThrow(
      new ForbiddenError(ErrorCodeApp.FORBIDDEN),
    );
  });

  it('should throw ForbiddenError when a valid super-admin-realm token lacks the super-admin role', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'valid-token',
    });
    jwtService.verify.mockReturnValueOnce({
      sub: '1',
      email: 'user@nway.com',
      iss: 'https://auth.nway.com/realms/super-admin',
      realm_access: { roles: [] },
    });

    await expect(sut.canActivate(context)).rejects.toThrow(
      new ForbiddenError(ErrorCodeApp.FORBIDDEN),
    );
  });
});
