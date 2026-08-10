import { DeliveryPriceProviders } from '@/core/order/delivery-price/application/constants/providers';
import { DeliveryPriceOutputMapper } from '@/core/order/delivery-price/application/outputs/delivery-price.output';
import { DeliveryPriceQuery } from '@/core/order/delivery-price/application/queries/status.query';
import { CreateDeliveryPriceUseCase } from '@/core/order/delivery-price/application/usecases/create-delivery-price/create-delivery-price.usecase';
import { DeleteDeliveryPriceUseCase } from '@/core/order/delivery-price/application/usecases/delete-delivery-price/delete-delivery-price.usecase';
import { FindDeliveryPriceesPaginatedUseCase } from '@/core/order/delivery-price/application/usecases/find-paginated/find-delivery-price-paginated.usecase';
import { UpdateDeliveryPriceUseCase } from '@/core/order/delivery-price/application/usecases/update-delivery-price/update-delivery-price.usecase';
import { DeliveryPriceRepository } from '@/core/order/delivery-price/domain/repositories/delivery-price.repository';
import { DeliveryPriceController } from '@/core/order/delivery-price/infra/controllers/delivery-price.controller';
import { DeliveryPriceTypeOrmQuery } from '@/core/order/delivery-price/infra/database/typeorm/queries/delivery-price.query';
import { DeliveryPriceTypeOrmRepository } from '@/core/order/delivery-price/infra/database/typeorm/repositories/delivery-price-typeorm.repository';
import { DeliveryPriceSchema } from '@/core/order/delivery-price/infra/database/typeorm/schemas/delivery-price.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([DeliveryPriceSchema]), DatabaseModule],
  controllers: [DeliveryPriceController],
  providers: [
    DeliveryPriceOutputMapper,
    {
      provide: DeliveryPriceProviders.DELIVERY_PRICE_REPOSITORY,
      useClass: DeliveryPriceTypeOrmRepository,
    },
    {
      provide: DeliveryPriceProviders.DELIVERY_PRICE_QUERY,
      useClass: DeliveryPriceTypeOrmQuery,
    },
    {
      provide: CreateDeliveryPriceUseCase,
      useFactory: (
        uow: UnitOfWork,
        deliveryPriceRepository: DeliveryPriceRepository,
        loggedUserService: LoggedUserService,
        deliveryPriceOutputMapper: DeliveryPriceOutputMapper,
      ) => {
        return new CreateDeliveryPriceUseCase(
          uow,
          deliveryPriceRepository,
          loggedUserService,
          deliveryPriceOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        DeliveryPriceProviders.DELIVERY_PRICE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        DeliveryPriceOutputMapper,
      ],
    },
    {
      provide: UpdateDeliveryPriceUseCase,
      useFactory: (
        uow: UnitOfWork,
        deliveryPriceRepository: DeliveryPriceRepository,
        loggedUserService: LoggedUserService,
        deliveryPriceOutputMapper: DeliveryPriceOutputMapper,
      ) => {
        return new UpdateDeliveryPriceUseCase(
          uow,
          deliveryPriceRepository,
          loggedUserService,
          deliveryPriceOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        DeliveryPriceProviders.DELIVERY_PRICE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        DeliveryPriceOutputMapper,
      ],
    },
    {
      provide: DeleteDeliveryPriceUseCase,
      useFactory: (
        uow: UnitOfWork,
        deliveryPriceRepository: DeliveryPriceRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeleteDeliveryPriceUseCase(
          uow,
          deliveryPriceRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        DeliveryPriceProviders.DELIVERY_PRICE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindDeliveryPriceesPaginatedUseCase,
      useFactory: (
        deliveryPriceQuery: DeliveryPriceQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindDeliveryPriceesPaginatedUseCase(
          deliveryPriceQuery,
          loggedUserService,
        );
      },
      inject: [
        DeliveryPriceProviders.DELIVERY_PRICE_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
  ],
  exports: [DeliveryPriceProviders.DELIVERY_PRICE_QUERY],
})
export class DeliveryPriceModule {}
