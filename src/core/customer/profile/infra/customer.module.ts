import { CustomerProviders } from '@/core/customer/profile/application/constants/providers';
import { CustomerOutputMapper } from '@/core/customer/profile/application/outputs/customer.output';
import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { FindCustomerUserByIdService } from '@/core/customer/profile/application/services/find-customer.service';
import { ConfirmCustomerEmailUseCase } from '@/core/customer/profile/application/usecases/confirm-email/confirm-customer-email.usecase';
import { DeactivateCustomerAccountUseCase } from '@/core/customer/profile/application/usecases/deactivate-account/deactivate-account.usecase';
import { FindCustomerProfileUseCase } from '@/core/customer/profile/application/usecases/find-profile/find-customer-profile.usecase';
import { ForgotPasswordUseCase } from '@/core/customer/profile/application/usecases/forgot-password/forgot-password.usecase';
import { CustomerLoginUseCase } from '@/core/customer/profile/application/usecases/login/customer-login.usecase';
import { CustomerLogoutUseCase } from '@/core/customer/profile/application/usecases/logout/customer-logout.usecase';
import { CustomerRefreshTokenUseCase } from '@/core/customer/profile/application/usecases/refresh/customer-refresh-token.usecase';
import { RegisterCustomerUseCase } from '@/core/customer/profile/application/usecases/register-customer/register-customer.usecase';
import { ResendVerifyEmailUseCase } from '@/core/customer/profile/application/usecases/resend-verify-email/resend-verify-email.usecase';
import { ResetPasswordUseCase } from '@/core/customer/profile/application/usecases/reset-password/reset-password.usecase';
import { UpdateCustomerProfileUseCase } from '@/core/customer/profile/application/usecases/update-profile/update-customer-profile.usecase';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerTypeOrmRepository } from '@/core/customer/profile/infra/database/typeorm/repositories/customer-typeorm.repository';
import { CustomerSchema } from '@/core/customer/profile/infra/database/typeorm/schemas/customer.schema';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { CookiesService } from '@/shared/application/services/cookies.service';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { CookiesModule } from '@/shared/infra/services/cookies/cookies.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerController } from './controllers/customer.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([CustomerSchema]),
    DatabaseModule,
    CookiesModule,
    MailServiceModule,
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
        mailService: MailService,
      ) => {
        return new RegisterCustomerUseCase(
          uow,
          customerRepository,
          customerOutputMapper,
          authService,
          envConfigService,
          mailService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerProviders.CUSTOMER_REPOSITORY,
        CustomerOutputMapper,
        Providers.AUTH_SERVICE_CUSTOMER,
        Providers.ENV_CONFIG_SERVICE,
        Providers.MAIL_SERVICE,
      ],
    },
    {
      provide: CustomerLoginUseCase,
      useFactory: (
        uow: UnitOfWork,
        authService: AuthService,
        customerRepository: CustomerRepository,
        authTokenService: CustomerAuthTokenService,
      ) => {
        return new CustomerLoginUseCase(
          uow,
          authService,
          customerRepository,
          authTokenService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        Providers.AUTH_SERVICE_CUSTOMER,
        CustomerProviders.CUSTOMER_REPOSITORY,
        CustomerProviders.CUSTOMER_AUTH_TOKEN_SERVICE,
      ],
    },
    {
      provide: DeactivateCustomerAccountUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerRepository: CustomerRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeactivateCustomerAccountUseCase(
          uow,
          customerRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerProviders.CUSTOMER_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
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
    {
      provide: CustomerProviders.FIND_CUSTOMER_USER_BY_ID_SERVICE,
      useFactory: (customerRepository: CustomerRepository) => {
        return new FindCustomerUserByIdService(customerRepository);
      },
      inject: [CustomerProviders.CUSTOMER_REPOSITORY],
    },
    {
      provide: CustomerLogoutUseCase,
      useFactory: (
        authService: AuthService,
        authTokenService: CustomerAuthTokenService,
      ) => {
        return new CustomerLogoutUseCase(authService, authTokenService);
      },
      inject: [
        Providers.AUTH_SERVICE_CUSTOMER,
        CustomerProviders.CUSTOMER_AUTH_TOKEN_SERVICE,
      ],
    },
    {
      provide: CustomerRefreshTokenUseCase,
      useFactory: (
        authService: AuthService,
        authTokenService: CustomerAuthTokenService,
      ) => {
        return new CustomerRefreshTokenUseCase(authService, authTokenService);
      },
      inject: [
        Providers.AUTH_SERVICE_CUSTOMER,
        CustomerProviders.CUSTOMER_AUTH_TOKEN_SERVICE,
      ],
    },
    {
      provide: FindCustomerProfileUseCase,
      useFactory: (
        customerRepository: CustomerRepository,
        loggedUserService: LoggedUserService,
        customerOutputMapper: CustomerOutputMapper,
      ) => {
        return new FindCustomerProfileUseCase(
          customerRepository,
          loggedUserService,
          customerOutputMapper,
        );
      },
      inject: [
        CustomerProviders.CUSTOMER_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        CustomerOutputMapper,
      ],
    },
    {
      provide: UpdateCustomerProfileUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerRepository: CustomerRepository,
        loggedUserService: LoggedUserService,
        customerOutputMapper: CustomerOutputMapper,
      ) => {
        return new UpdateCustomerProfileUseCase(
          uow,
          customerRepository,
          loggedUserService,
          customerOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerProviders.CUSTOMER_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        CustomerOutputMapper,
      ],
    },
    {
      provide: ForgotPasswordUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerRepository: CustomerRepository,
        mailService: MailService,
        envConfigService: EnvConfigService,
      ) => {
        return new ForgotPasswordUseCase(
          uow,
          customerRepository,
          mailService,
          envConfigService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerProviders.CUSTOMER_REPOSITORY,
        Providers.MAIL_SERVICE,
        Providers.ENV_CONFIG_SERVICE,
      ],
    },
    {
      provide: ResetPasswordUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerRepository: CustomerRepository,
        authService: AuthService,
      ) => {
        return new ResetPasswordUseCase(uow, customerRepository, authService);
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerProviders.CUSTOMER_REPOSITORY,
        Providers.AUTH_SERVICE_CUSTOMER,
      ],
    },
    {
      provide: ConfirmCustomerEmailUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerRepository: CustomerRepository,
        authService: AuthService,
      ) => {
        return new ConfirmCustomerEmailUseCase(
          uow,
          customerRepository,
          authService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerProviders.CUSTOMER_REPOSITORY,
        Providers.AUTH_SERVICE_CUSTOMER,
      ],
    },
    {
      provide: ResendVerifyEmailUseCase,
      useFactory: (
        uow: UnitOfWork,
        customerRepository: CustomerRepository,
        mailService: MailService,
        envConfigService: EnvConfigService,
      ) => {
        return new ResendVerifyEmailUseCase(
          uow,
          customerRepository,
          mailService,
          envConfigService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CustomerProviders.CUSTOMER_REPOSITORY,
        Providers.MAIL_SERVICE,
        Providers.ENV_CONFIG_SERVICE,
      ],
    },
  ],
  exports: [
    CustomerProviders.FIND_CUSTOMER_USER_BY_ID_SERVICE,
    CustomerProviders.CUSTOMER_REPOSITORY,
  ],
})
export class CustomerModule {}
