import { CustomerModule } from '@/core/customer/profile/infra/customer.module';
import { CollaboratorModule } from '@/core/establishment/collaborator/infra/collaborator.module';
import { FunctionalitySchema } from '@/core/establishment/functionality/infra/database/typeorm/schemas/functionality.schema';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { HttpService } from '@/shared/application/services/http.service';
import { FunctionalitySync } from '@/shared/infra/auth/database/typeorm/helpers/functionalities-sync';
import { AuthGuard } from '@/shared/infra/auth/guards/auth.guard';
import { SuperAdminGuard } from '@/shared/infra/auth/guards/super-admin.guard';
import { CaslAbilityService } from '@/shared/infra/auth/services/casl/casl-ability.service';
import { AuthKeycloackService } from '@/shared/infra/auth/services/keycloack/auth-keycloack.service';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      useFactory: async () => {
        return {
          signOptions: {
            algorithm: 'RS256',
          },
        };
      },
      inject: [Providers.ENV_CONFIG_SERVICE],
    }),
    HttpModule,
    CollaboratorModule,
    CustomerModule,
    TypeOrmModule.forFeature([FunctionalitySchema]),
  ],
  providers: [
    AuthGuard,
    SuperAdminGuard,
    { provide: Providers.ABILITY_SERVICE, useClass: CaslAbilityService },
    {
      provide: Providers.AUTH_SERVICE_CUSTOMER,
      useFactory: (
        httpService: HttpService,
        envConfigService: EnvConfigService,
      ) => {
        return new AuthKeycloackService(
          httpService,
          envConfigService,
          'customer',
          envConfigService.getAuthServiceCustomerClientId(),
        );
      },
      inject: [Providers.HTTP_SERVICE, Providers.ENV_CONFIG_SERVICE],
    },
    {
      provide: Providers.AUTH_SERVICE_ESTABLISHMENT,
      useFactory: (
        httpService: HttpService,
        envConfigService: EnvConfigService,
      ) => {
        return new AuthKeycloackService(
          httpService,
          envConfigService,
          'establishment',
          envConfigService.getAuthServiceEstablishmentClientId(),
        );
      },
      inject: [Providers.HTTP_SERVICE, Providers.ENV_CONFIG_SERVICE],
    },
    {
      provide: Providers.AUTH_SERVICE_SUPER_ADMIN,
      useFactory: (
        httpService: HttpService,
        envConfigService: EnvConfigService,
      ) => {
        return new AuthKeycloackService(
          httpService,
          envConfigService,
          'super-admin',
          envConfigService.getAuthServiceSuperAdminClientId(),
        );
      },
      inject: [Providers.HTTP_SERVICE, Providers.ENV_CONFIG_SERVICE],
    },
    FunctionalitySync,
  ],
  exports: [
    AuthGuard,
    SuperAdminGuard,
    Providers.ABILITY_SERVICE,
    Providers.AUTH_SERVICE_CUSTOMER,
    Providers.AUTH_SERVICE_ESTABLISHMENT,
    Providers.AUTH_SERVICE_SUPER_ADMIN,
  ],
})
export class AuthModule {}
