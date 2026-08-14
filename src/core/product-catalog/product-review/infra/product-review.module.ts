import { ProductReviewProviders } from '@/core/product-catalog/product-review/application/constants/providers';
import { ProductReviewOutputMapper } from '@/core/product-catalog/product-review/application/outputs/product-review.output';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { CreateProductReviewUseCase } from '@/core/product-catalog/product-review/application/usecases/create/create-product-review.usecase';
import { DeleteProductReviewUseCase } from '@/core/product-catalog/product-review/application/usecases/delete/delete-product-review.usecase';
import { FindProductReviewsPaginatedUseCase } from '@/core/product-catalog/product-review/application/usecases/find-by-product/find-product-reviews-paginated.usecase';
import { FindMyReviewStatusUseCase } from '@/core/product-catalog/product-review/application/usecases/find-my-status/find-my-review-status.usecase';
import { UpdateProductReviewUseCase } from '@/core/product-catalog/product-review/application/usecases/update/update-product-review.usecase';
import { ProductReviewRepository } from '@/core/product-catalog/product-review/domain/repositories/product-review.repository';
import { ProductReviewController } from '@/core/product-catalog/product-review/infra/controllers/product-review.controller';
import { ProductReviewTypeOrmQuery } from '@/core/product-catalog/product-review/infra/database/typeorm/queries/product-review-typeorm.query';
import { ProductReviewTypeOrmRepository } from '@/core/product-catalog/product-review/infra/database/typeorm/repositories/product-review-typeorm.repository';
import { ProductReviewSchema } from '@/core/product-catalog/product-review/infra/database/typeorm/schemas/product-review.schema';
import { OrderItemSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    DatabaseModule,
    TypeOrmModule.forFeature([ProductReviewSchema, OrderItemSchema]),
  ],
  controllers: [ProductReviewController],
  providers: [
    ProductReviewOutputMapper,
    {
      provide: ProductReviewProviders.PRODUCT_REVIEW_REPOSITORY,
      useClass: ProductReviewTypeOrmRepository,
    },
    {
      provide: ProductReviewProviders.PRODUCT_REVIEW_QUERY,
      useClass: ProductReviewTypeOrmQuery,
    },
    {
      provide: FindProductReviewsPaginatedUseCase,
      useFactory: (productReviewQuery: ProductReviewQuery) => {
        return new FindProductReviewsPaginatedUseCase(productReviewQuery);
      },
      inject: [ProductReviewProviders.PRODUCT_REVIEW_QUERY],
    },
    {
      provide: FindMyReviewStatusUseCase,
      useFactory: (
        productReviewRepository: ProductReviewRepository,
        productReviewQuery: ProductReviewQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindMyReviewStatusUseCase(
          productReviewRepository,
          productReviewQuery,
          loggedUserService,
        );
      },
      inject: [
        ProductReviewProviders.PRODUCT_REVIEW_REPOSITORY,
        ProductReviewProviders.PRODUCT_REVIEW_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: CreateProductReviewUseCase,
      useFactory: (
        uow: UnitOfWork,
        productReviewRepository: ProductReviewRepository,
        productReviewQuery: ProductReviewQuery,
        loggedUserService: LoggedUserService,
        productReviewOutputMapper: ProductReviewOutputMapper,
      ) => {
        return new CreateProductReviewUseCase(
          uow,
          productReviewRepository,
          productReviewQuery,
          loggedUserService,
          productReviewOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        ProductReviewProviders.PRODUCT_REVIEW_REPOSITORY,
        ProductReviewProviders.PRODUCT_REVIEW_QUERY,
        Providers.LOGGED_USER_SERVICE,
        ProductReviewOutputMapper,
      ],
    },
    {
      provide: UpdateProductReviewUseCase,
      useFactory: (
        uow: UnitOfWork,
        productReviewRepository: ProductReviewRepository,
        loggedUserService: LoggedUserService,
        productReviewOutputMapper: ProductReviewOutputMapper,
      ) => {
        return new UpdateProductReviewUseCase(
          uow,
          productReviewRepository,
          loggedUserService,
          productReviewOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        ProductReviewProviders.PRODUCT_REVIEW_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        ProductReviewOutputMapper,
      ],
    },
    {
      provide: DeleteProductReviewUseCase,
      useFactory: (
        uow: UnitOfWork,
        productReviewRepository: ProductReviewRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeleteProductReviewUseCase(
          uow,
          productReviewRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        ProductReviewProviders.PRODUCT_REVIEW_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
  ],
  exports: [ProductReviewProviders.PRODUCT_REVIEW_QUERY],
})
export class ProductReviewModule {}
