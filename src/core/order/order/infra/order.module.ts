import { CartProviders } from '@/core/customer/cart/application/constants/providers';
import { CartQuery } from '@/core/customer/cart/application/queries/cart.query';
import { CartDeliveryQuoteService } from '@/core/customer/cart/application/services/cart-delivery-quote.service';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import { CartModule } from '@/core/customer/cart/infra/cart.module';
import { CustomerAddressProviders } from '@/core/customer/customer-addresses/application/constants/providers';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { CustomerAddressesModule } from '@/core/customer/customer-addresses/infra/customer-addresses.module';
import { CustomerProviders } from '@/core/customer/profile/application/constants/providers';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerModule } from '@/core/customer/profile/infra/customer.module';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentModule } from '@/core/establishment/company/infra/establishment.module';
import { OrderProviders } from '@/core/order/order/application/constants/providers';
import { OrderQuery } from '@/core/order/order/application/queries/order.query';
import { CancelOrdersBySuspensionService } from '@/core/order/order/application/services/cancel-orders-by-suspension.service';
import { CancelOrderUseCase } from '@/core/order/order/application/usecases/cancel-order/cancel-order.usecase';
import { ChangeOrderStatusUseCase } from '@/core/order/order/application/usecases/change-order-status/change-order-status.usecase';
import { CreateOrderUseCase } from '@/core/order/order/application/usecases/create-order/create-order.usecase';
import { FinalizeOrderUseCase } from '@/core/order/order/application/usecases/finalize-order/finalize-order.usecase';
import { FindMyOrdersPaginatedUseCase } from '@/core/order/order/application/usecases/find-my-orders-paginated/find-my-orders-paginated.usecase';
import { FindOrderByIdUseCase } from '@/core/order/order/application/usecases/find-order-by-id/find-order-by-id.usecase';
import { FindOrdersPaginatedUseCase } from '@/core/order/order/application/usecases/find-orders-paginated/find-orders-paginated.usecase';
import { EstablishmentOrderController } from '@/core/order/order/infra/controllers/establishment-order.controller';
import { OrderController } from '@/core/order/order/infra/controllers/order.controller';
import { OrderTypeOrmQuery } from '@/core/order/order/infra/database/typeorm/queries/order-typeorm.query';
import { OrderItemTypeOrmRepository } from '@/core/order/order/infra/database/typeorm/repositories/order-item-typeorm.repository';
import { OrderTypeOrmRepository } from '@/core/order/order/infra/database/typeorm/repositories/order-typeorm.repository';
import { OrderItemCustomFieldAnswerSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item-custom-field-answer.schema';
import { OrderItemSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item.schema';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { PaymentMethodProviders } from '@/core/order/payment-method/application/constants/providers';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import { PaymentMethodModule } from '@/core/order/payment-method/infra/payment-method.module';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { StatusProviders } from '@/core/order/status/application/constants/providers';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { StatusModule } from '@/core/order/status/infra/status.module';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { CityQuery } from '@/shared/application/queries/city.query';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail.module';
import { WebsocketsModule } from '@/shared/infra/websockets/websockets.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrderSchema,
      OrderItemSchema,
      OrderItemCustomFieldAnswerSchema,
    ]),
    DatabaseModule,
    CartModule,
    CustomerAddressesModule,
    StatusModule,
    PaymentMethodModule,
    WebsocketsModule,
    EstablishmentModule,
    CustomerModule,
    MailServiceModule,
  ],
  controllers: [OrderController, EstablishmentOrderController],
  providers: [
    {
      provide: OrderProviders.ORDER_REPOSITORY,
      useClass: OrderTypeOrmRepository,
    },
    {
      provide: OrderProviders.ORDER_ITEM_REPOSITORY,
      useClass: OrderItemTypeOrmRepository,
    },
    {
      provide: OrderProviders.ORDER_QUERY,
      useClass: OrderTypeOrmQuery,
    },
    {
      provide: FindOrdersPaginatedUseCase,
      useFactory: (
        orderQuery: OrderQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindOrdersPaginatedUseCase(orderQuery, loggedUserService);
      },
      inject: [OrderProviders.ORDER_QUERY, Providers.LOGGED_USER_SERVICE],
    },
    {
      provide: FindMyOrdersPaginatedUseCase,
      useFactory: (
        orderQuery: OrderQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindMyOrdersPaginatedUseCase(orderQuery, loggedUserService);
      },
      inject: [OrderProviders.ORDER_QUERY, Providers.LOGGED_USER_SERVICE],
    },
    {
      provide: FindOrderByIdUseCase,
      useFactory: (
        orderQuery: OrderQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindOrderByIdUseCase(orderQuery, loggedUserService);
      },
      inject: [OrderProviders.ORDER_QUERY, Providers.LOGGED_USER_SERVICE],
    },
    {
      provide: ChangeOrderStatusUseCase,
      useFactory: (
        uow: UnitOfWork,
        orderRepository: OrderTypeOrmRepository,
        statusRepository: StatusRepository,
        loggedUserService: LoggedUserService,
        orderEventsService: OrderEventsService,
      ) => {
        return new ChangeOrderStatusUseCase(
          uow,
          orderRepository,
          statusRepository,
          loggedUserService,
          orderEventsService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        OrderProviders.ORDER_REPOSITORY,
        StatusProviders.STATUS_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        OrderProviders.ORDER_EVENTS_SERVICE,
      ],
    },
    {
      provide: FinalizeOrderUseCase,
      useFactory: (
        uow: UnitOfWork,
        orderRepository: OrderTypeOrmRepository,
        statusRepository: StatusRepository,
        loggedUserService: LoggedUserService,
        orderEventsService: OrderEventsService,
      ) => {
        return new FinalizeOrderUseCase(
          uow,
          orderRepository,
          statusRepository,
          loggedUserService,
          orderEventsService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        OrderProviders.ORDER_REPOSITORY,
        StatusProviders.STATUS_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        OrderProviders.ORDER_EVENTS_SERVICE,
      ],
    },
    {
      provide: CancelOrderUseCase,
      useFactory: (
        uow: UnitOfWork,
        orderRepository: OrderTypeOrmRepository,
        statusRepository: StatusRepository,
        loggedUserService: LoggedUserService,
        orderEventsService: OrderEventsService,
      ) => {
        return new CancelOrderUseCase(
          uow,
          orderRepository,
          statusRepository,
          loggedUserService,
          orderEventsService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        OrderProviders.ORDER_REPOSITORY,
        StatusProviders.STATUS_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        OrderProviders.ORDER_EVENTS_SERVICE,
      ],
    },
    {
      provide: CreateOrderUseCase,
      useFactory: (
        uow: UnitOfWork,
        cartQuery: CartQuery,
        cartItemRepository: CartItemRepository,
        customerAddressRepository: CustomerAddressRepository,
        cityQuery: CityQuery,
        cartDeliveryQuoteService: CartDeliveryQuoteService,
        paymentMethodRepository: PaymentMethodRepository,
        statusRepository: StatusRepository,
        orderRepository: OrderTypeOrmRepository,
        orderItemRepository: OrderItemTypeOrmRepository,
        loggedUserService: LoggedUserService,
        orderEventsService: OrderEventsService,
        establishmentRepository: EstablishmentRepository,
      ) => {
        return new CreateOrderUseCase(
          uow,
          cartQuery,
          cartItemRepository,
          customerAddressRepository,
          cityQuery,
          cartDeliveryQuoteService,
          paymentMethodRepository,
          statusRepository,
          orderRepository,
          orderItemRepository,
          loggedUserService,
          orderEventsService,
          establishmentRepository,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CartProviders.CART_QUERY,
        CartProviders.CART_ITEM_REPOSITORY,
        CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
        Providers.CITY_QUERY,
        CartProviders.CART_DELIVERY_QUOTE_SERVICE,
        PaymentMethodProviders.PAYMENT_METHOD_REPOSITORY,
        StatusProviders.STATUS_REPOSITORY,
        OrderProviders.ORDER_REPOSITORY,
        OrderProviders.ORDER_ITEM_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        OrderProviders.ORDER_EVENTS_SERVICE,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
      ],
    },
    {
      provide: OrderProviders.CANCEL_ORDERS_BY_SUSPENSION_SERVICE,
      useFactory: (
        uow: UnitOfWork,
        orderRepository: OrderTypeOrmRepository,
        statusRepository: StatusRepository,
        orderEventsService: OrderEventsService,
        customerRepository: CustomerRepository,
        mailService: MailService,
      ) => {
        return new CancelOrdersBySuspensionService(
          uow,
          orderRepository,
          statusRepository,
          orderEventsService,
          customerRepository,
          mailService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        OrderProviders.ORDER_REPOSITORY,
        StatusProviders.STATUS_REPOSITORY,
        OrderProviders.ORDER_EVENTS_SERVICE,
        CustomerProviders.CUSTOMER_REPOSITORY,
        Providers.MAIL_SERVICE,
      ],
    },
  ],
  exports: [OrderProviders.CANCEL_ORDERS_BY_SUSPENSION_SERVICE],
})
export class OrderModule {}
