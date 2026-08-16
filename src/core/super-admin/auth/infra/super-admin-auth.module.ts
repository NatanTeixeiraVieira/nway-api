import { SuperAdminProviders } from '@/core/super-admin/auth/application/constants/providers';
import { SuperAdminAuthTokenService } from '@/core/super-admin/auth/application/services/auth-tokens.service';
import { SuperAdminLoginUseCase } from '@/core/super-admin/auth/application/usecases/login/super-admin-login.usecase';
import { SuperAdminLogoutUseCase } from '@/core/super-admin/auth/application/usecases/logout/super-admin-logout.usecase';
import { SuperAdminRefreshTokenUseCase } from '@/core/super-admin/auth/application/usecases/refresh/super-admin-refresh-token.usecase';
import { SuperAdminController } from '@/core/super-admin/auth/infra/controllers/super-admin.controller';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { CookiesService } from '@/shared/application/services/cookies.service';
import { CookiesModule } from '@/shared/infra/services/cookies/cookies.module';
import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    CookiesModule,
    // Scoped to this module only - login/refresh rate limiting must not
    // affect the existing global establishment/customer endpoints.
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60000, limit: 20 }]),
  ],
  controllers: [SuperAdminController],
  providers: [
    {
      provide: SuperAdminProviders.AUTH_TOKEN_SERVICE,
      useFactory: (
        envConfigService: EnvConfigService,
        cookiesService: CookiesService,
      ) => {
        return new SuperAdminAuthTokenService(envConfigService, cookiesService);
      },
      inject: [Providers.ENV_CONFIG_SERVICE, Providers.COOKIES_SERVICE],
    },
    {
      provide: SuperAdminLoginUseCase,
      useFactory: (
        authService: AuthService,
        authTokenService: SuperAdminAuthTokenService,
        jwtService: JwtService,
        envConfigService: EnvConfigService,
      ) => {
        return new SuperAdminLoginUseCase(
          authService,
          authTokenService,
          jwtService,
          envConfigService,
        );
      },
      inject: [
        Providers.AUTH_SERVICE_SUPER_ADMIN,
        SuperAdminProviders.AUTH_TOKEN_SERVICE,
        JwtService,
        Providers.ENV_CONFIG_SERVICE,
      ],
    },
    {
      provide: SuperAdminRefreshTokenUseCase,
      useFactory: (
        authService: AuthService,
        authTokenService: SuperAdminAuthTokenService,
      ) => {
        return new SuperAdminRefreshTokenUseCase(authService, authTokenService);
      },
      inject: [
        Providers.AUTH_SERVICE_SUPER_ADMIN,
        SuperAdminProviders.AUTH_TOKEN_SERVICE,
      ],
    },
    {
      provide: SuperAdminLogoutUseCase,
      useFactory: (
        authService: AuthService,
        authTokenService: SuperAdminAuthTokenService,
      ) => {
        return new SuperAdminLogoutUseCase(authService, authTokenService);
      },
      inject: [
        Providers.AUTH_SERVICE_SUPER_ADMIN,
        SuperAdminProviders.AUTH_TOKEN_SERVICE,
      ],
    },
  ],
})
export class SuperAdminAuthModule {}
