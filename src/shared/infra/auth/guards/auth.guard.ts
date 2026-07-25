import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { FindCollaboratorUserByIdService } from '@/core/establishment/collaborator/application/services/find-collaborator.service';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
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
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  Scope,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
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
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }

    let payload: TokenPayload;

    try {
      payload = this.jwtService.verify<TokenPayload>(token);
    } catch (error) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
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

  private extractToken(request: FastifyRequest) {
    const token = request.cookies[CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN];

    return token;
  }
}
