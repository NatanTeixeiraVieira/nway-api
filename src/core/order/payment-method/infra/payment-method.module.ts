import { CartProviders } from '@/core/customer/cart/application/constants/providers';
import { CartQuery } from '@/core/customer/cart/application/queries/cart.query';
import { CartModule } from '@/core/customer/cart/infra/cart.module';
import { PaymentMethodProviders } from '@/core/order/payment-method/application/constants/providers';
import { PaymentMethodOutputMapper } from '@/core/order/payment-method/application/outputs/payment-method.output';
import { PaymentMethodQuery } from '@/core/order/payment-method/application/queries/payment-method.query';
import { ChangePaymentMethodActivationUseCase } from '@/core/order/payment-method/application/usecases/change-activation/change-payment-method-activation.usecase';
import { CreatePaymentMethodUseCase } from '@/core/order/payment-method/application/usecases/create-payment-method/create-payment-method.usecase';
import { DeletePaymentMethodUseCase } from '@/core/order/payment-method/application/usecases/delete-status/delete-payment-method.usecase';
import { FindActiveEstablishmentPaymentMethodsForCustomerUseCase } from '@/core/order/payment-method/application/usecases/find-active-for-customer/find-active-payment-methods-for-customer.usecase';
import { FindPaymentMethodsPaginatedUseCase } from '@/core/order/payment-method/application/usecases/find-paginated/find-payment-method-paginated.usecase';
import { FindPaymentMethodsDefaultUseCase } from '@/core/order/payment-method/application/usecases/find-payment-methods-default/find-payment-methods-default.usecase';
import { UpdatePaymentMethodUseCase } from '@/core/order/payment-method/application/usecases/update-payment-method/update-payment-method.usecase';
import { PaymentMethodUsageQuery } from '@/core/order/payment-method/application/queries/payment-method-usage.query';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import { PaymentMethodUsageTypeOrmQuery } from '@/core/order/payment-method/infra/database/typeorm/queries/payment-method-usage.query';
import { CustomerPaymentMethodController } from '@/core/order/payment-method/infra/controllers/customer-payment-method.controller';
import { PaymentMethodController } from '@/core/order/payment-method/infra/controllers/payment-method.controller';
import { PaymentMethodTypeOrmQuery } from '@/core/order/payment-method/infra/database/typeorm/queries/payment-method.query';
import { PaymentMethodTypeOrmRepository } from '@/core/order/payment-method/infra/database/typeorm/repositories/payment-method-typeorm.repository';
import { EstablishmentPaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/establishment-payment-methods.schema';
import { PaymentMethodsSchema } from '@/core/order/payment-method/infra/database/typeorm/schemas/payment-method.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PaymentMethodsSchema,
      EstablishmentPaymentMethodsSchema,
    ]),
    DatabaseModule,
    CartModule,
  ],
  controllers: [PaymentMethodController, CustomerPaymentMethodController],
  providers: [
    PaymentMethodOutputMapper,
    {
      provide: PaymentMethodProviders.PAYMENT_METHOD_REPOSITORY,
      useClass: PaymentMethodTypeOrmRepository,
    },
    {
      provide: PaymentMethodProviders.PAYMENT_METHOD_QUERY,
      useClass: PaymentMethodTypeOrmQuery,
    },
    {
      provide: CreatePaymentMethodUseCase,
      useFactory: (
        uow: UnitOfWork,
        paymentMethodRepository: PaymentMethodRepository,
        loggedUserService: LoggedUserService,
        paymentMethodOutputMapper: PaymentMethodOutputMapper,
      ) => {
        return new CreatePaymentMethodUseCase(
          uow,
          paymentMethodRepository,
          loggedUserService,
          paymentMethodOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        PaymentMethodProviders.PAYMENT_METHOD_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        PaymentMethodOutputMapper,
      ],
    },
    {
      provide: UpdatePaymentMethodUseCase,
      useFactory: (
        uow: UnitOfWork,
        paymentMethodRepository: PaymentMethodRepository,
        loggedUserService: LoggedUserService,
        paymentMethodOutputMapper: PaymentMethodOutputMapper,
      ) => {
        return new UpdatePaymentMethodUseCase(
          uow,
          paymentMethodRepository,
          loggedUserService,
          paymentMethodOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        PaymentMethodProviders.PAYMENT_METHOD_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        PaymentMethodOutputMapper,
      ],
    },
    {
      provide: ChangePaymentMethodActivationUseCase,
      useFactory: (
        uow: UnitOfWork,
        paymentMethodRepository: PaymentMethodRepository,
        loggedUserService: LoggedUserService,
        paymentMethodQuery: PaymentMethodQuery,
        paymentMethodOutputMapper: PaymentMethodOutputMapper,
      ) => {
        return new ChangePaymentMethodActivationUseCase(
          uow,
          paymentMethodRepository,
          loggedUserService,
          paymentMethodQuery,
          paymentMethodOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        PaymentMethodProviders.PAYMENT_METHOD_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        PaymentMethodProviders.PAYMENT_METHOD_QUERY,
        PaymentMethodOutputMapper,
      ],
    },
    {
      provide: DeletePaymentMethodUseCase,
      useFactory: (
        uow: UnitOfWork,
        paymentMethodRepository: PaymentMethodRepository,
        loggedUserService: LoggedUserService,
        paymentMethodUsageQuery: PaymentMethodUsageQuery,
      ) => {
        return new DeletePaymentMethodUseCase(
          uow,
          paymentMethodRepository,
          loggedUserService,
          paymentMethodUsageQuery,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        PaymentMethodProviders.PAYMENT_METHOD_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        PaymentMethodProviders.PAYMENT_METHOD_USAGE_QUERY,
      ],
    },
    {
      provide: PaymentMethodProviders.PAYMENT_METHOD_USAGE_QUERY,
      useClass: PaymentMethodUsageTypeOrmQuery,
    },
    {
      provide: FindPaymentMethodsPaginatedUseCase,
      useFactory: (
        paymentMethodQuery: PaymentMethodQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindPaymentMethodsPaginatedUseCase(
          paymentMethodQuery,
          loggedUserService,
        );
      },
      inject: [
        PaymentMethodProviders.PAYMENT_METHOD_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindPaymentMethodsDefaultUseCase,
      useFactory: (
        paymentMethodQuery: PaymentMethodQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindPaymentMethodsDefaultUseCase(
          paymentMethodQuery,
          loggedUserService,
        );
      },
      inject: [
        PaymentMethodProviders.PAYMENT_METHOD_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindActiveEstablishmentPaymentMethodsForCustomerUseCase,
      useFactory: (
        cartQuery: CartQuery,
        paymentMethodQuery: PaymentMethodQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindActiveEstablishmentPaymentMethodsForCustomerUseCase(
          cartQuery,
          paymentMethodQuery,
          loggedUserService,
        );
      },
      inject: [
        CartProviders.CART_QUERY,
        PaymentMethodProviders.PAYMENT_METHOD_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
  ],
  exports: [
    PaymentMethodProviders.PAYMENT_METHOD_REPOSITORY,
    PaymentMethodProviders.PAYMENT_METHOD_QUERY,
  ],
})
export class PaymentMethodModule {}
