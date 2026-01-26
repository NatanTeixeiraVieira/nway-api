import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ForbiddenError } from '@/shared/application/errors/forbidden-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { TokenPayload } from '@/shared/infra/auth/types/token-payload';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { FastifyRequest } from 'fastify';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();

    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }

    try {
      const payload = this.jwtService.verify<TokenPayload>(token);

      this.validatePermissions(payload);

      return true;
    } catch (e) {
      throw new UnauthorizedError(ErrorCodeApp.INVALID_ACCESS_TOKEN);
    }
  }

  private extractToken(request: FastifyRequest) {
    const token = '';

    return token;
  }

  private validatePermissions(payload: TokenPayload) {
    const roles = payload?.realm_access?.roles ?? [];

    // TODO Improve permissions verification
    if (!roles.includes('superadmin')) {
      throw new ForbiddenError(ErrorCodeApp.ACCESS_NOT_ALLOWED);
    }

    return true;
  }
}
