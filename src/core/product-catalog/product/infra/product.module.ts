import { EditLockQuery } from '@/core/establishment/edit-lock/application/queries/edit-lock.query';
import { EditLockProviders } from '@/core/establishment/edit-lock/application/constants/providers';
import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockModule } from '@/core/establishment/edit-lock/infra/edit-lock.module';
import { CategoryProviders } from '@/core/product-catalog/category/application/constants/providers';
import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { CategoryModule } from '@/core/product-catalog/category/infra/category.module';
import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { FavoriteProviders } from '@/core/customer/favorite/application/constants/providers';
import { FavoriteQuery } from '@/core/customer/favorite/application/queries/favorite.query';
import { FavoriteModule } from '@/core/customer/favorite/infra/favorite.module';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { EstablishmentModule } from '@/core/establishment/company/infra/establishment.module';
import { ProductReviewProviders } from '@/core/product-catalog/product-review/application/constants/providers';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { ProductReviewModule } from '@/core/product-catalog/product-review/infra/product-review.module';
import { ProductProviders } from '@/core/product-catalog/product/application/constants/providers';
import { ProductOutputMapper } from '@/core/product-catalog/product/application/outputs/product.output';
import { ProductQuery } from '@/core/product-catalog/product/application/queries/product.query';
import { CreateProductUseCase } from '@/core/product-catalog/product/application/usecases/create/create-product.usecase';
import { FindProductByIdUseCase } from '@/core/product-catalog/product/application/usecases/find-by-id/find-product-by-id.usecase';
import { FindPriceRangeUseCase } from '@/core/product-catalog/product/application/usecases/find-price-range/find-price-range.usecase';
import { FindProductsPaginatedUseCase } from '@/core/product-catalog/product/application/usecases/find-paginated/find-products-paginated.usecase';
import { FindPublishedProductByIdUseCase } from '@/core/product-catalog/product/application/usecases/find-published-product-by-id/find-published-product-by-id.usecase';
import { SearchPublishedProductsUseCase } from '@/core/product-catalog/product/application/usecases/search-published-products/search-published-products.usecase';
import { UpdateProductUseCase } from '@/core/product-catalog/product/application/usecases/update/update-product.usecase';
import { ProductRepository } from '@/core/product-catalog/product/domain/repositories/product.repository';
import { ProductTypeOrmQuery } from '@/core/product-catalog/product/infra/database/typeorm/queries/product-typeorm.query';
import { ProductTypeOrmRepository } from '@/core/product-catalog/product/infra/database/typeorm/repositories/product-typeorm.repository';
import { ProductCustomFieldOptionsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-field-options.schema';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { ProductImagesSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-images.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { StorageService } from '@/shared/application/services/storage.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { StorageModule } from '@/shared/infra/services/storage/storage.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductController } from './controllers/product.controller';

@Module({
  imports: [
    DatabaseModule,
    EditLockModule,
    CategoryModule,
    EstablishmentModule,
    ProductReviewModule,
    FavoriteModule,
    StorageModule,
    TypeOrmModule.forFeature([
      ProductSchema,
      CategoryProductsSchema,
      ProductImagesSchema,
      ProductCustomFieldsSchema,
      ProductCustomFieldOptionsSchema,
    ]),
  ],
  controllers: [ProductController],
  providers: [
    ProductOutputMapper,
    {
      provide: ProductProviders.PRODUCT_REPOSITORY,
      useClass: ProductTypeOrmRepository,
    },
    {
      provide: ProductProviders.PRODUCT_QUERY,
      useClass: ProductTypeOrmQuery,
    },
    {
      provide: CreateProductUseCase,
      useFactory: (
        uow: UnitOfWork,
        productRepository: ProductRepository,
        loggedUserService: LoggedUserService,
        productOutputMapper: ProductOutputMapper,
        vinculateProductInCategoryService: VinculateProductInCategoryService,
        storageService: StorageService,
      ) => {
        return new CreateProductUseCase(
          uow,
          productRepository,
          loggedUserService,
          productOutputMapper,
          vinculateProductInCategoryService,
          storageService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        ProductProviders.PRODUCT_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        ProductOutputMapper,
        CategoryProviders.VINCULATE_PRODUCT_IN_CATEGORY_SERVICE,
        Providers.STORAGE_SERVICE,
      ],
    },
    {
      provide: UpdateProductUseCase,
      useFactory: (
        uow: UnitOfWork,
        productRepository: ProductRepository,
        productQuery: ProductQuery,
        loggedUserService: LoggedUserService,
        productOutputMapper: ProductOutputMapper,
        vinculateProductInCategoryService: VinculateProductInCategoryService,
        storageService: StorageService,
        assertEditLockService: AssertEditLockService,
      ) => {
        return new UpdateProductUseCase(
          uow,
          productRepository,
          productQuery,
          loggedUserService,
          productOutputMapper,
          vinculateProductInCategoryService,
          storageService,
          assertEditLockService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        ProductProviders.PRODUCT_REPOSITORY,
        ProductProviders.PRODUCT_QUERY,
        Providers.LOGGED_USER_SERVICE,
        ProductOutputMapper,
        CategoryProviders.VINCULATE_PRODUCT_IN_CATEGORY_SERVICE,
        Providers.STORAGE_SERVICE,
        EditLockProviders.ASSERT_EDIT_LOCK_SERVICE,
      ],
    },
    {
      provide: FindProductsPaginatedUseCase,
      useFactory: (
        productQuery: ProductQuery,
        loggedUserService: LoggedUserService,
        storageService: StorageService,
        editLockQuery: EditLockQuery,
      ) => {
        return new FindProductsPaginatedUseCase(
          productQuery,
          loggedUserService,
          storageService,
          editLockQuery,
        );
      },
      inject: [
        ProductProviders.PRODUCT_QUERY,
        Providers.LOGGED_USER_SERVICE,
        Providers.STORAGE_SERVICE,
        EditLockProviders.EDIT_LOCK_QUERY,
      ],
    },
    {
      provide: SearchPublishedProductsUseCase,
      useFactory: (
        productQuery: ProductQuery,
        storageService: StorageService,
        productReviewQuery: ProductReviewQuery,
        favoriteQuery: FavoriteQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new SearchPublishedProductsUseCase(
          productQuery,
          storageService,
          productReviewQuery,
          favoriteQuery,
          loggedUserService,
        );
      },
      inject: [
        ProductProviders.PRODUCT_QUERY,
        Providers.STORAGE_SERVICE,
        ProductReviewProviders.PRODUCT_REVIEW_QUERY,
        FavoriteProviders.FAVORITE_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindPriceRangeUseCase,
      useFactory: (productQuery: ProductQuery) => {
        return new FindPriceRangeUseCase(productQuery);
      },
      inject: [ProductProviders.PRODUCT_QUERY],
    },
    {
      provide: FindProductByIdUseCase,
      useFactory: (
        productQuery: ProductQuery,
        loggedUserService: LoggedUserService,
        storageService: StorageService,
      ) => {
        return new FindProductByIdUseCase(
          productQuery,
          loggedUserService,
          storageService,
        );
      },
      inject: [
        ProductProviders.PRODUCT_QUERY,
        Providers.LOGGED_USER_SERVICE,
        Providers.STORAGE_SERVICE,
      ],
    },
    {
      provide: FindPublishedProductByIdUseCase,
      useFactory: (
        productQuery: ProductQuery,
        establishmentQuery: EstablishmentQuery,
        storageService: StorageService,
        productReviewQuery: ProductReviewQuery,
        favoriteQuery: FavoriteQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindPublishedProductByIdUseCase(
          productQuery,
          establishmentQuery,
          storageService,
          productReviewQuery,
          favoriteQuery,
          loggedUserService,
        );
      },
      inject: [
        ProductProviders.PRODUCT_QUERY,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.STORAGE_SERVICE,
        ProductReviewProviders.PRODUCT_REVIEW_QUERY,
        FavoriteProviders.FAVORITE_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
  ],
})
export class ProductModule {}
