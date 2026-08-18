import { CartProviders } from '@/core/customer/cart/application/constants/providers';
import { CartProductQuery } from '@/core/customer/cart/application/queries/cart-product.query';
import { CartQuery } from '@/core/customer/cart/application/queries/cart.query';
import { CartDeliveryQuoteService } from '@/core/customer/cart/application/services/cart-delivery-quote.service';
import { AddCartItemUseCase } from '@/core/customer/cart/application/usecases/add-item/add-cart-item.usecase';
import { GetCartDeliveryQuoteUseCase } from '@/core/customer/cart/application/usecases/get-delivery-quote/get-cart-delivery-quote.usecase';
import { GetCartUseCase } from '@/core/customer/cart/application/usecases/get-cart/get-cart.usecase';
import { RemoveCartItemUseCase } from '@/core/customer/cart/application/usecases/remove-item/remove-cart-item.usecase';
import { SetCartItemAnswersUseCase } from '@/core/customer/cart/application/usecases/set-item-answers/set-cart-item-answers.usecase';
import { UpdateCartItemQuantityUseCase } from '@/core/customer/cart/application/usecases/update-quantity/update-cart-item-quantity.usecase';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import { CartController } from '@/core/customer/cart/infra/controllers/cart.controller';
import { CartProductTypeOrmQuery } from '@/core/customer/cart/infra/database/typeorm/queries/cart-product-typeorm.query';
import { CartTypeOrmQuery } from '@/core/customer/cart/infra/database/typeorm/queries/cart-typeorm.query';
import { CartItemTypeOrmRepository } from '@/core/customer/cart/infra/database/typeorm/repositories/cart-item-typeorm.repository';
import { CustomerCartItemCustomFieldAnswerSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item-custom-field-answer.schema';
import { CustomerCartItemSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item.schema';
import { CustomerAddressProviders } from '@/core/customer/customer-addresses/application/constants/providers';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { CustomerAddressesModule } from '@/core/customer/customer-addresses/infra/customer-addresses.module';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { EstablishmentModule } from '@/core/establishment/company/infra/establishment.module';
import { DeliveryPriceProviders } from '@/core/order/delivery-price/application/constants/providers';
import { DeliveryPriceQuery } from '@/core/order/delivery-price/application/queries/status.query';
import { DeliveryPriceModule } from '@/core/order/delivery-price/infra/delivery-price-module.module';
import { ProductCustomFieldOptionsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-field-options.schema';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { StorageService } from '@/shared/application/services/storage.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
import { StorageModule } from '@/shared/infra/services/storage/storage.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CustomerCartItemSchema,
      CustomerCartItemCustomFieldAnswerSchema,
      ProductSchema,
      ProductCustomFieldsSchema,
      ProductCustomFieldOptionsSchema,
    ]),
    DatabaseModule,
    CustomerAddressesModule,
    EstablishmentModule,
    DeliveryPriceModule,
    PostalCodeModule,
    StorageModule,
  ],
  controllers: [CartController],
  providers: [
    {
      provide: CartProviders.CART_ITEM_REPOSITORY,
      useClass: CartItemTypeOrmRepository,
    },
    {
      provide: CartProviders.CART_QUERY,
      useClass: CartTypeOrmQuery,
    },
    {
      provide: CartProviders.CART_PRODUCT_QUERY,
      useClass: CartProductTypeOrmQuery,
    },
    {
      provide: CartProviders.CART_DELIVERY_QUOTE_SERVICE,
      useFactory: (
        customerAddressRepository: CustomerAddressRepository,
        postalCodeService: PostalCodeService,
        establishmentQuery: EstablishmentQuery,
        deliveryPriceQuery: DeliveryPriceQuery,
      ) => {
        return new CartDeliveryQuoteService(
          customerAddressRepository,
          postalCodeService,
          establishmentQuery,
          deliveryPriceQuery,
        );
      },
      inject: [
        CustomerAddressProviders.CUSTOMER_ADDRESS_REPOSITORY,
        Providers.POSTAL_CODE_SERVICE,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        DeliveryPriceProviders.DELIVERY_PRICE_QUERY,
      ],
    },
    {
      provide: GetCartUseCase,
      useFactory: (
        cartQuery: CartQuery,
        establishmentQuery: EstablishmentQuery,
        loggedUserService: LoggedUserService,
        storageService: StorageService,
      ) => {
        return new GetCartUseCase(
          cartQuery,
          establishmentQuery,
          loggedUserService,
          storageService,
        );
      },
      inject: [
        CartProviders.CART_QUERY,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.LOGGED_USER_SERVICE,
        Providers.STORAGE_SERVICE,
      ],
    },
    {
      provide: AddCartItemUseCase,
      useFactory: (
        uow: UnitOfWork,
        cartItemRepository: CartItemRepository,
        cartQuery: CartQuery,
        cartProductQuery: CartProductQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new AddCartItemUseCase(
          uow,
          cartItemRepository,
          cartQuery,
          cartProductQuery,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CartProviders.CART_ITEM_REPOSITORY,
        CartProviders.CART_QUERY,
        CartProviders.CART_PRODUCT_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: UpdateCartItemQuantityUseCase,
      useFactory: (
        uow: UnitOfWork,
        cartItemRepository: CartItemRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new UpdateCartItemQuantityUseCase(
          uow,
          cartItemRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CartProviders.CART_ITEM_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: RemoveCartItemUseCase,
      useFactory: (
        uow: UnitOfWork,
        cartItemRepository: CartItemRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new RemoveCartItemUseCase(
          uow,
          cartItemRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CartProviders.CART_ITEM_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: SetCartItemAnswersUseCase,
      useFactory: (
        uow: UnitOfWork,
        cartItemRepository: CartItemRepository,
        cartProductQuery: CartProductQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new SetCartItemAnswersUseCase(
          uow,
          cartItemRepository,
          cartProductQuery,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CartProviders.CART_ITEM_REPOSITORY,
        CartProviders.CART_PRODUCT_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: GetCartDeliveryQuoteUseCase,
      useFactory: (
        cartQuery: CartQuery,
        cartDeliveryQuoteService: CartDeliveryQuoteService,
        loggedUserService: LoggedUserService,
      ) => {
        return new GetCartDeliveryQuoteUseCase(
          cartQuery,
          cartDeliveryQuoteService,
          loggedUserService,
        );
      },
      inject: [
        CartProviders.CART_QUERY,
        CartProviders.CART_DELIVERY_QUOTE_SERVICE,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
  ],
  exports: [
    CartProviders.CART_QUERY,
    CartProviders.CART_ITEM_REPOSITORY,
    CartProviders.CART_DELIVERY_QUOTE_SERVICE,
  ],
})
export class CartModule {}
