import { CollaboratorModule } from '@/core/establishment/collaborator/infra/collaborator.module';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { HttpService } from '@/shared/application/services/http.service';
import { AuthGuard } from '@/shared/infra/auth/guards/auth.guard';
import { CaslAbilityService } from '@/shared/infra/auth/services/casl/casl-ability.service';
import { AuthKeycloackService } from '@/shared/infra/auth/services/keycloack/auth-keycloack.service';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      useFactory: async (envConfigService: EnvConfigService) => {
        return {
          privateKey: envConfigService.getJwtPrivateKey(),
          publicKey: envConfigService.getJwtPublicKey(),
          signOptions: {
            algorithm: 'RS256',
          },
        };
      },
      inject: [Providers.ENV_CONFIG_SERVICE],
    }),
    HttpModule,
    CollaboratorModule,
  ],
  providers: [
    AuthGuard,
    { provide: Providers.ABILITY_SERVICE, useClass: CaslAbilityService },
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
  exports: [AuthGuard, Providers.ABILITY_SERVICE, Providers.AUTH_SERVICE],
})
export class AuthModule {}
