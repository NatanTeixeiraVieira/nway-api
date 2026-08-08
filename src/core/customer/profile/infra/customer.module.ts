import { CustomerProviders } from '@/core/customer/profile/application/constants/providers';
import { CustomerOutputMapper } from '@/core/customer/profile/application/outputs/customer.output';
import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { CustomerLoginUseCase } from '@/core/customer/profile/application/usecases/login/customer-login.usecase';
import { RegisterCustomerUseCase } from '@/core/customer/profile/application/usecases/register-customer/register-customer.usecase';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerTypeOrmRepository } from '@/core/customer/profile/infra/database/typeorm/repositories/customer-typeorm.repository';
import { CustomerSchema } from '@/core/customer/profile/infra/database/typeorm/schemas/customer.schema';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { CookiesService } from '@/shared/application/services/cookies.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { CookiesModule } from '@/shared/infra/services/cookies/cookies.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerController } from './controllers/customer.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([CustomerSchema]),
    DatabaseModule,
    CookiesModule,
  ],
  controllers: [CustomerController],
  providers: [
    {
      provide: CustomerProviders.CUSTOMER_REPOSITORY,
      useClass: CustomerTypeOrmRepository,
    },
    CustomerOutputMapper,
    {
      provide: RegisterCustomerUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerRepository: CustomerRepository,
        customerOutputMapper: CustomerOutputMapper,
        authService: AuthService,
        envConfigService: EnvConfigService,
      ) => {
        return new RegisterCustomerUseCase(
          uow,
          customerRepository,
          customerOutputMapper,
          authService,
          envConfigService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerProviders.CUSTOMER_REPOSITORY,
        CustomerOutputMapper,
        Providers.AUTH_SERVICE_CUSTOMER,
        Providers.ENV_CONFIG_SERVICE,
      ],
    },
    {
      provide: CustomerLoginUseCase,
      useFactory: (
        authService: AuthService,
        customerRepository: CustomerRepository,
        authTokenService: CustomerAuthTokenService,
      ) => {
        return new CustomerLoginUseCase(
          authService,
          customerRepository,
          authTokenService,
        );
      },
      inject: [
        Providers.AUTH_SERVICE_CUSTOMER,
        CustomerProviders.CUSTOMER_REPOSITORY,
        CustomerProviders.CUSTOMER_AUTH_TOKEN_SERVICE,
      ],
    },
    {
      provide: CustomerProviders.CUSTOMER_AUTH_TOKEN_SERVICE,
      useFactory: (
        envConfigService: EnvConfigService,
        cookiesService: CookiesService,
      ) => {
        return new CustomerAuthTokenService(envConfigService, cookiesService);
      },
      inject: [Providers.ENV_CONFIG_SERVICE, Providers.COOKIES_SERVICE],
    },
  ],
})
export class CustomerModule {}
