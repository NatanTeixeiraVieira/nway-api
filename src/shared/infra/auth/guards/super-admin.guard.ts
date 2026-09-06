import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { SUPER_ADMIN_REALM_ROLE } from '@/shared/domain/auth/roles/super-admin-role';
import { TokenPayload } from '@/shared/infra/auth/types/token-payload';
import {
  AuthRealms,
  verifyRealmToken,
} from '@/shared/infra/auth/utils/verify-realm-token';
import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
// Side-effect import: brings @fastify/cookie's `FastifyRequest.cookies`
// type augmentation into scope for entry points that don't go through
// main.ts (where the plugin is normally registered).
import '@fastify/cookie';
import { FastifyRequest } from 'fastify';

@Injectable()
export class SuperAdminGuard implements CanActivate {
  constructor(
    @Inject(Providers.ENV_CONFIG_SERVICE)
    private readonly envConfigService: EnvConfigService,
    private readonly jwtService: JwtService,
  ) {}

  // Only the super-admin realm's key is accepted. Accepting the
  // establishment/customer keys as well would reduce the whole boundary to a
  // role *name* carried by a token minted in a lower-trust realm — any realm
  // that ever gained a role called `super-admin` would grant platform-wide
  // powers.
  //
  // The original reason for the wider check was to avoid leaking *which*
  // check failed (401 vs 403). That is preserved by collapsing both failures
  // onto the same 403: a caller cannot tell a bad signature from a missing
  // role. A missing cookie stays a 401 because "not authenticated" is not a
  // secret.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const token = request.cookies[CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN];

    if (!token) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }

    let payload: TokenPayload;

    try {
      payload = verifyRealmToken(
        this.jwtService,
        token,
        this.envConfigService.getSuperAdminJwtPublicKey(),
        AuthRealms.SUPER_ADMIN,
      );
    } catch {
      throw new ForbiddenError(ErrorCodeApp.FORBIDDEN);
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
