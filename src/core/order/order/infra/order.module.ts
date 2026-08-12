import { CartProviders } from '@/core/customer/cart/application/constants/providers';
import { CartQuery } from '@/core/customer/cart/application/queries/cart.query';
import { CartDeliveryQuoteService } from '@/core/customer/cart/application/services/cart-delivery-quote.service';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import { CartModule } from '@/core/customer/cart/infra/cart.module';
import { CustomerAddressProviders } from '@/core/customer/customer-addresses/application/constants/providers';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { CustomerAddressesModule } from '@/core/customer/customer-addresses/infra/customer-addresses.module';
import { OrderProviders } from '@/core/order/order/application/constants/providers';
import { CreateOrderUseCase } from '@/core/order/order/application/usecases/create-order/create-order.usecase';
import { OrderController } from '@/core/order/order/infra/controllers/order.controller';
import { OrderItemTypeOrmRepository } from '@/core/order/order/infra/database/typeorm/repositories/order-item-typeorm.repository';
import { OrderTypeOrmRepository } from '@/core/order/order/infra/database/typeorm/repositories/order-typeorm.repository';
import { OrderItemSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item.schema';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { PaymentMethodProviders } from '@/core/order/payment-method/application/constants/providers';
import { PaymentMethodRepository } from '@/core/order/payment-method/domain/repositories/payment-method.repository';
import { PaymentMethodModule } from '@/core/order/payment-method/infra/payment-method.module';
import { StatusProviders } from '@/core/order/status/application/constants/providers';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { StatusModule } from '@/core/order/status/infra/status.module';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { CityQuery } from '@/shared/application/queries/city.query';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([OrderSchema, OrderItemSchema]),
    DatabaseModule,
    CartModule,
    CustomerAddressesModule,
    StatusModule,
    PaymentMethodModule,
  ],
  controllers: [OrderController],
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
      ],
    },
  ],
})
export class OrderModule {}
