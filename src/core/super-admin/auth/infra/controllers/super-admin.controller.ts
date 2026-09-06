import { SuperAdminLoginUseCase } from '@/core/super-admin/auth/application/usecases/login/super-admin-login.usecase';
import { SuperAdminLogoutUseCase } from '@/core/super-admin/auth/application/usecases/logout/super-admin-logout.usecase';
import { SuperAdminRefreshTokenUseCase } from '@/core/super-admin/auth/application/usecases/refresh/super-admin-refresh-token.usecase';
import { SuperAdminLoginDocResponse } from '@/core/super-admin/auth/infra/decorators/super-admin-login-doc-response.decorator';
import { SuperAdminLogoutDocResponse } from '@/core/super-admin/auth/infra/decorators/super-admin-logout-doc-response.decorator';
import { SuperAdminRefreshTokenDocResponse } from '@/core/super-admin/auth/infra/decorators/super-admin-refresh-token-doc-response.decorator';
import { SuperAdminLoginDto } from '@/core/super-admin/auth/infra/dtos/super-admin-login.dto';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { SuperAdminGuard } from '@/shared/infra/auth/guards/super-admin.guard';
import {
  Body,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
// Side-effect import: brings @fastify/cookie's `FastifyRequest.cookies`
// type augmentation into scope for entry points that don't go through
// main.ts (where the plugin is normally registered).
import '@fastify/cookie';
import { FastifyRequest } from 'fastify';

@Controller('super-admin')
export class SuperAdminController {
  constructor(
    private readonly loginUseCase: SuperAdminLoginUseCase,
    private readonly refreshUseCase: SuperAdminRefreshTokenUseCase,
    private readonly logoutUseCase: SuperAdminLogoutUseCase,
  ) {}

  // @Public() here only exempts this route from the GLOBAL establishment/
  // customer AuthGuard, which has no notion of super-admin cookies and
  // would 401 before this controller ever runs. It does NOT mean "no auth
  // required" - login/refresh legitimately need no prior token, and logout
  // below carries its own SuperAdminGuard as the real check.
  @SuperAdminLoginDocResponse()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/login')
  async login(@Body() loginDto: SuperAdminLoginDto): Promise<void> {
    return this.loginUseCase.execute(loginDto);
  }

  @SuperAdminRefreshTokenDocResponse()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/refresh')
  async refresh(@Req() req: FastifyRequest): Promise<void> {
    return this.refreshUseCase.execute({
      refreshToken:
        req.cookies[CookiesConstants.SUPER_ADMIN_REFRESH_TOKEN] ?? '',
    });
  }

  @SuperAdminLogoutDocResponse()
  @UseGuards(SuperAdminGuard)
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/logout')
  async logout(@Req() req: FastifyRequest): Promise<void> {
    return this.logoutUseCase.execute({
      refreshToken:
        req.cookies[CookiesConstants.SUPER_ADMIN_REFRESH_TOKEN] ?? '',
    });
  }
}
