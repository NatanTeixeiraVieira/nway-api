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

  it('should throw UnauthorizedError when the token fails verification against every known realm key', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'garbage-token',
    });
    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid signature');
    });

    await expect(sut.canActivate(context)).rejects.toThrow(
      new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN),
    );
    expect(jwtService.verify).toHaveBeenCalledTimes(3);
  });

  it('should throw ForbiddenError (not Unauthorized) when a valid super-admin-realm token lacks the super-admin role', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'valid-token',
    });
    jwtService.verify.mockReturnValueOnce({
      sub: '1',
      email: 'user@nway.com',
      realm_access: { roles: [] },
    });

    await expect(sut.canActivate(context)).rejects.toThrow(
      new ForbiddenError(ErrorCodeApp.FORBIDDEN),
    );
  });

  it('should throw ForbiddenError when a genuine establishment/customer token is used against a super-admin route', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'establishment-token',
    });

    // Fails against the super-admin key, succeeds against the
    // establishment key - simulating a curl request that reuses a real
    // establishment collaborator's token against a super-admin endpoint.
    jwtService.verify
      .mockImplementationOnce(() => {
        throw new Error('invalid signature');
      })
      .mockReturnValueOnce({
        sub: '1',
        email: 'collaborator@nway.com',
        realm_access: { roles: ['ESTABLISHMENT_ADMIN'] },
      });

    await expect(sut.canActivate(context)).rejects.toThrow(
      new ForbiddenError(ErrorCodeApp.FORBIDDEN),
    );
    expect(jwtService.verify).toHaveBeenCalledTimes(2);
  });

  it('should allow access when the token verifies against the super-admin key and carries the super-admin role', async () => {
    const context = makeContext({
      [CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN]: 'valid-token',
    });
    jwtService.verify.mockReturnValueOnce({
      sub: '1',
      email: 'superadmin@nway.com',
      realm_access: { roles: ['super-admin'] },
    });

    await expect(sut.canActivate(context)).resolves.toBe(true);
  });
});
