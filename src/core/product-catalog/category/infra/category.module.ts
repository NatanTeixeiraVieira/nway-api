import { CategoryProviders } from '@/core/product-catalog/category/application/constants/providers';
import { CategoryOutputMapper } from '@/core/product-catalog/category/application/outputs/category.output';
import { CategoryQuery } from '@/core/product-catalog/category/application/queries/category.query';
import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { CreateCategoryUseCase } from '@/core/product-catalog/category/application/usecases/create-category/create-category.usecase';
import { DeleteCategoryUseCase } from '@/core/product-catalog/category/application/usecases/delete-category/delete-category.usecase';
import { FindCategoryProductsUseCase } from '@/core/product-catalog/category/application/usecases/find-category-products/find-category-products.usecase';
import { FindCategoriesPaginatedUseCase } from '@/core/product-catalog/category/application/usecases/find-paginated/find-categories-paginated.usecase';
import { FindPublicCategoriesUseCase } from '@/core/product-catalog/category/application/usecases/find-public-categories/find-public-categories.usecase';
import { ReorderCategoryUseCase } from '@/core/product-catalog/category/application/usecases/reorder-categories/reorder-categories.usecase';
import { ReorderCategoryProductsUseCase } from '@/core/product-catalog/category/application/usecases/reorder-products/reorder-products.usecase';
import { UpdateCategoryUseCase } from '@/core/product-catalog/category/application/usecases/update-category/update-category.usecase';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import { CategoryTypeOrmQuery } from '@/core/product-catalog/category/infra/database/typeorm/queries/category.query';
import { CategoryTypeOrmRepository } from '@/core/product-catalog/category/infra/database/typeorm/repositories/category-typeorm.repository';
import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { CategorySchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { StorageService } from '@/shared/application/services/storage.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { StorageModule } from '@/shared/infra/services/storage/storage.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryController } from './controllers/category.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CategorySchema,
      CategoryProductsSchema,
      ProductSchema,
    ]),
    DatabaseModule,
    StorageModule,
  ],
  controllers: [CategoryController],
  providers: [
    CategoryOutputMapper,
    {
      provide: CategoryProviders.CATEGORY_REPOSITORY,
      useClass: CategoryTypeOrmRepository,
    },
    {
      provide: CategoryProviders.CATEGORY_QUERY,
      useClass: CategoryTypeOrmQuery,
    },
    {
      provide: CreateCategoryUseCase,
      useFactory: (
        uow: UnitOfWork,
        categoryRepository: CategoryRepository,
        loggedUserService: LoggedUserService,
        categoryOutputMapper: CategoryOutputMapper,
      ) => {
        return new CreateCategoryUseCase(
          uow,
          categoryRepository,
          loggedUserService,
          categoryOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CategoryProviders.CATEGORY_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        CategoryOutputMapper,
      ],
    },
    {
      provide: FindCategoryProductsUseCase,
      useFactory: (
        categoryQuery: CategoryQuery,
        loggedUserService: LoggedUserService,
        storageService: StorageService,
      ) => {
        return new FindCategoryProductsUseCase(
          categoryQuery,
          loggedUserService,
          storageService,
        );
      },
      inject: [
        CategoryProviders.CATEGORY_QUERY,
        Providers.LOGGED_USER_SERVICE,
        Providers.STORAGE_SERVICE,
      ],
    },
    {
      provide: UpdateCategoryUseCase,
      useFactory: (
        uow: UnitOfWork,
        categoryRepository: CategoryRepository,
        loggedUserService: LoggedUserService,
        categoryOutputMapper: CategoryOutputMapper,
      ) => {
        return new UpdateCategoryUseCase(
          uow,
          categoryRepository,
          loggedUserService,
          categoryOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CategoryProviders.CATEGORY_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        CategoryOutputMapper,
      ],
    },
    {
      provide: ReorderCategoryProductsUseCase,
      useFactory: (
        uow: UnitOfWork,
        categoryRepository: CategoryRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new ReorderCategoryProductsUseCase(
          uow,
          categoryRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CategoryProviders.CATEGORY_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: ReorderCategoryUseCase,
      useFactory: (
        uow: UnitOfWork,
        categoryRepository: CategoryRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new ReorderCategoryUseCase(
          uow,
          categoryRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CategoryProviders.CATEGORY_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: DeleteCategoryUseCase,
      useFactory: (
        uow: UnitOfWork,
        categoryRepository: CategoryRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeleteCategoryUseCase(
          uow,
          categoryRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CategoryProviders.CATEGORY_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindCategoriesPaginatedUseCase,
      useFactory: (
        categoryQuery: CategoryQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindCategoriesPaginatedUseCase(
          categoryQuery,
          loggedUserService,
        );
      },
      inject: [CategoryProviders.CATEGORY_QUERY, Providers.LOGGED_USER_SERVICE],
    },
    {
      provide: FindPublicCategoriesUseCase,
      useFactory: (categoryQuery: CategoryQuery) => {
        return new FindPublicCategoriesUseCase(categoryQuery);
      },
      inject: [CategoryProviders.CATEGORY_QUERY],
    },
    {
      provide: CategoryProviders.VINCULATE_PRODUCT_IN_CATEGORY_SERVICE,
      useFactory: (
        categoryRepository: CategoryRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new VinculateProductInCategoryService(
          categoryRepository,
          loggedUserService,
        );
      },
      inject: [
        CategoryProviders.CATEGORY_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
  ],
  exports: [CategoryProviders.VINCULATE_PRODUCT_IN_CATEGORY_SERVICE],
})
export class CategoryModule {}
