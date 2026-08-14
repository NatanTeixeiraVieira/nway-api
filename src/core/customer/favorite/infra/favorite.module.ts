import { FavoriteProviders } from '@/core/customer/favorite/application/constants/providers';
import { FavoriteQuery } from '@/core/customer/favorite/application/queries/favorite.query';
import { CountFavoritesUseCase } from '@/core/customer/favorite/application/usecases/count/count-favorites.usecase';
import { FindFavoritesPaginatedUseCase } from '@/core/customer/favorite/application/usecases/find-paginated/find-favorites-paginated.usecase';
import { ToggleFavoriteUseCase } from '@/core/customer/favorite/application/usecases/toggle/toggle-favorite.usecase';
import { FavoriteItemRepository } from '@/core/customer/favorite/domain/repositories/favorite-item.repository';
import { FavoriteController } from '@/core/customer/favorite/infra/controllers/favorite.controller';
import { FavoriteProductTypeOrmQuery } from '@/core/customer/favorite/infra/database/typeorm/queries/favorite-product-typeorm.query';
import { FavoriteTypeOrmQuery } from '@/core/customer/favorite/infra/database/typeorm/queries/favorite-typeorm.query';
import { FavoriteItemTypeOrmRepository } from '@/core/customer/favorite/infra/database/typeorm/repositories/favorite-item-typeorm.repository';
import { CustomerFavoriteItemSchema } from '@/core/customer/favorite/infra/database/typeorm/schemas/customer-favorite-item.schema';
import { ProductReviewProviders } from '@/core/product-catalog/product-review/application/constants/providers';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { ProductReviewModule } from '@/core/product-catalog/product-review/infra/product-review.module';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { StorageService } from '@/shared/application/services/storage.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { StorageModule } from '@/shared/infra/services/storage/storage.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([CustomerFavoriteItemSchema, ProductSchema]),
    DatabaseModule,
    ProductReviewModule,
    StorageModule,
  ],
  controllers: [FavoriteController],
  providers: [
    {
      provide: FavoriteProviders.FAVORITE_ITEM_REPOSITORY,
      useClass: FavoriteItemTypeOrmRepository,
    },
    {
      provide: FavoriteProviders.FAVORITE_QUERY,
      useClass: FavoriteTypeOrmQuery,
    },
    {
      provide: FavoriteProviders.FAVORITE_PRODUCT_QUERY,
      useClass: FavoriteProductTypeOrmQuery,
    },
    {
      provide: ToggleFavoriteUseCase,
      useFactory: (
        uow: UnitOfWork,
        favoriteItemRepository: FavoriteItemRepository,
        favoriteProductQuery: FavoriteProductTypeOrmQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new ToggleFavoriteUseCase(
          uow,
          favoriteItemRepository,
          favoriteProductQuery,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        FavoriteProviders.FAVORITE_ITEM_REPOSITORY,
        FavoriteProviders.FAVORITE_PRODUCT_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindFavoritesPaginatedUseCase,
      useFactory: (
        favoriteQuery: FavoriteQuery,
        storageService: StorageService,
        productReviewQuery: ProductReviewQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindFavoritesPaginatedUseCase(
          favoriteQuery,
          storageService,
          productReviewQuery,
          loggedUserService,
        );
      },
      inject: [
        FavoriteProviders.FAVORITE_QUERY,
        Providers.STORAGE_SERVICE,
        ProductReviewProviders.PRODUCT_REVIEW_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: CountFavoritesUseCase,
      useFactory: (
        favoriteQuery: FavoriteQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new CountFavoritesUseCase(favoriteQuery, loggedUserService);
      },
      inject: [FavoriteProviders.FAVORITE_QUERY, Providers.LOGGED_USER_SERVICE],
    },
  ],
  exports: [FavoriteProviders.FAVORITE_QUERY],
})
export class FavoriteModule {}
