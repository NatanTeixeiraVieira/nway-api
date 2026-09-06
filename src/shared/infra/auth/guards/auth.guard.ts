import { CustomerProviders } from '@/core/customer/profile/application/constants/providers';
import { FindCustomerUserByIdService } from '@/core/customer/profile/application/services/find-customer.service';
import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { FindCollaboratorUserByIdService } from '@/core/establishment/collaborator/application/services/find-collaborator.service';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { PermissionsType } from '@/shared/domain/auth/permissions/permissions';
import { RolesDefinition } from '@/shared/domain/auth/roles/roles';
import { IS_PUBLIC_KEY } from '@/shared/infra/auth/decorators/authentication.decorator';
import { PERMISSIONS_KEY } from '@/shared/infra/auth/decorators/permission.decorator';
import { ROLES_KEY } from '@/shared/infra/auth/decorators/role.decorator';
import { CaslAbilityService } from '@/shared/infra/auth/services/casl/casl-ability.service';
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
  Scope,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
// Side-effect import: brings @fastify/cookie's `FastifyRequest.cookies`
// type augmentation into scope. Normally reached transitively via main.ts
// (where the plugin is registered), but entry points that bootstrap
// AppModule directly — e.g. scripts/e2e-seed.ts — never touch main.ts, so
// this file needs its own import for that type-check to work everywhere.
import '@fastify/cookie';
import { FastifyRequest } from 'fastify';

@Injectable({ scope: Scope.REQUEST })
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(Providers.ABILITY_SERVICE)
    private readonly abilityService: CaslAbilityService,
    @Inject(Providers.LOGGED_USER_SERVICE)
    private readonly loggedUserService: LoggedUserService,
    @Inject(CollaboratorProviders.FIND_COLLABORATOR_USER_BY_ID_SERVICE)
    private readonly findCollaboratorById: FindCollaboratorUserByIdService,
    @Inject(CustomerProviders.FIND_CUSTOMER_USER_BY_ID_SERVICE)
    private readonly findCustomerById: FindCustomerUserByIdService,
    @Inject(Providers.ENV_CONFIG_SERVICE)
    private readonly envConfigService: EnvConfigService,
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      await this.trySetLoggedUserIfPresent(request);
      return true;
    }

    const extracted = this.extractToken(request);

    if (!extracted) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }

    let payload: TokenPayload;

    try {
      payload = this.verifyForContext(extracted.token, extracted.context);
    } catch {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }

    if (extracted.context === 'customer') {
      const customerContext = await this.findCustomerById.findByEmail(
        payload.email,
      );

      if (!customerContext) {
        throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
      }

      if (!customerContext.isEnabled) {
        throw new UnauthorizedError(ErrorCodeApp.FORBIDDEN);
      }

      this.loggedUserService.setLoggedUser(customerContext);

      return true;
    }

    const userContext = await this.findCollaboratorById.findByEmail(
      payload.email,
    );

    if (!userContext) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }

    if (!userContext.isEnabled) {
      throw new UnauthorizedError(ErrorCodeApp.FORBIDDEN);
    }

    const roles = this.reflector.getAllAndOverride<RolesDefinition[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (roles && roles.length > 0) {
      const hasRole = roles.some((role) => userContext.roleName === role);

      if (!hasRole) {
        throw new ForbiddenError(ErrorCodeApp.FORBIDDEN);
      }
    }

    const permissions = this.reflector.getAllAndOverride<
      PermissionsType[] | undefined
    >(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    if (permissions && permissions.length > 0) {
      const ability = this.abilityService.createForUser({
        id: userContext.id,
        isEnabled: userContext.isEnabled,
        permissions: userContext.permissions,
        roleName: userContext.roleName,
        context: 'collaborator',
        establishmentId: userContext.establishmentId,
      });

      const hasPermission = permissions.every((permission) =>
        ability.can(permission.action, permission.resource),
      );

      if (!hasPermission) {
        throw new ForbiddenError(ErrorCodeApp.FORBIDDEN);
      }
    }

    this.loggedUserService.setLoggedUser(userContext);

    return true;
  }

  private async trySetLoggedUserIfPresent(
    request: FastifyRequest,
  ): Promise<void> {
    const extracted = this.extractToken(request);

    if (!extracted) return;

    try {
      const payload = this.verifyForContext(extracted.token, extracted.context);

      if (extracted.context === 'customer') {
        const customerContext = await this.findCustomerById.findByEmail(
          payload.email,
        );

        if (customerContext?.isEnabled) {
          this.loggedUserService.setLoggedUser(customerContext);
        }

        return;
      }

      const userContext = await this.findCollaboratorById.findByEmail(
        payload.email,
      );

      if (userContext?.isEnabled) {
        this.loggedUserService.setLoggedUser(userContext);
      }
    } catch {
      // Invalid/expired token on a public route: proceed as anonymous
      // instead of blocking access.
    }
  }

  private verifyForContext(
    token: string,
    context: 'collaborator' | 'customer',
  ): TokenPayload {
    return context === 'customer'
      ? verifyRealmToken(
          this.jwtService,
          token,
          this.envConfigService.getCustomerJwtPublicKey(),
          AuthRealms.CUSTOMER,
        )
      : verifyRealmToken(
          this.jwtService,
          token,
          this.envConfigService.getEstablishmentJwtPublicKey(),
          AuthRealms.ESTABLISHMENT,
        );
  }

  private extractToken(
    request: FastifyRequest,
  ): { token: string; context: 'collaborator' | 'customer' } | null {
    const establishmentToken =
      request.cookies[CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN];

    if (establishmentToken) {
      return { token: establishmentToken, context: 'collaborator' };
    }

    const customerToken =
      request.cookies[CookiesConstants.CUSTOMER_ACCESS_TOKEN];

    if (customerToken) {
      return { token: customerToken, context: 'customer' };
    }

    return null;
  }
}
