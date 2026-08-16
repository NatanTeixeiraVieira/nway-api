import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { SUPER_ADMIN_REALM_ROLE } from '@/shared/domain/auth/roles/super-admin-role';
import { verifyTokenAgainstKeys } from '@/shared/infra/auth/utils/verify-token-against-keys';
import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { FastifyRequest } from 'fastify';

@Injectable()
export class SuperAdminGuard implements CanActivate {
  constructor(
    @Inject(Providers.ENV_CONFIG_SERVICE)
    private readonly envConfigService: EnvConfigService,
    private readonly jwtService: JwtService,
  ) {}

  // Verifies against all three realms' public keys, not just the
  // super-admin one: a valid establishment/customer token must fail the
  // *role* check (403), not the *signature* check (401) — otherwise a
  // request authenticated by a different nway realm would surface as
  // "invalid token" instead of "not authorized", leaking which failure it
  // is and violating the "don't reveal why" requirement.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const token = request.cookies[CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN];

    if (!token) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }

    const payload = verifyTokenAgainstKeys(this.jwtService, token, [
      this.envConfigService.getSuperAdminJwtPublicKey(),
      this.envConfigService.getEstablishmentJwtPublicKey(),
      this.envConfigService.getCustomerJwtPublicKey(),
    ]);

    if (!payload) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }

    const hasRole = payload.realm_access?.roles?.includes(
      SUPER_ADMIN_REALM_ROLE,
    );

    if (!hasRole) {
      throw new ForbiddenError(ErrorCodeApp.FORBIDDEN);
    }

    return true;
  }
}
