import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { HttpService } from '@/shared/application/services/http.service';
import { AuthGuard } from '@/shared/infra/auth/guards/auth.guard';
import { AuthKeycloackService } from '@/shared/infra/auth/services/keycloack/auth-keycloack.service';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: async (envConfigService: EnvConfigService) => ({
        privateKey: envConfigService.getJwtPublicKey(),
        publicKey: envConfigService.getJwtPrivateKey(),
        signOptions: {
          algorithm: 'RS256',
        },
      }),
      inject: [Providers.ENV_CONFIG_SERVICE],
    }),
    HttpModule,
  ],
  providers: [
    AuthGuard,
    {
      provide: Providers.AUTH_SERVICE,
      useFactory: (
        httpService: HttpService,
        envConfigService: EnvConfigService,
      ) => {
        return new AuthKeycloackService(httpService, envConfigService);
      },
      inject: [Providers.HTTP_SERVICE, Providers.ENV_CONFIG_SERVICE],
    },
  ],
  exports: [AuthGuard, Providers.AUTH_SERVICE],
})
export class AuthModule {}
