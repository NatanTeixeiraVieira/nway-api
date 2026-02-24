import { CategoryProviders } from '@/core/product/category/application/constants/providers';
import { CategoryOutputMapper } from '@/core/product/category/application/outputs/category.output';
import { CategoryQuery } from '@/core/product/category/application/queries/category.query';
import { CreateCategoryUseCase } from '@/core/product/category/application/usecases/create-category/create-category.usecase';
import { DeleteCategoryUseCase } from '@/core/product/category/application/usecases/delete-category/delete-category.usecase';
import { FindCategoriesPaginatedUseCase } from '@/core/product/category/application/usecases/find-paginated/find-categories-paginated.usecase';
import { ReorderCategoryUseCase } from '@/core/product/category/application/usecases/reorder-categories/reorder-categories.usecase';
import { UpdateCategoryUseCase } from '@/core/product/category/application/usecases/update-category/update-category.usecase';
import { CategoryRepository } from '@/core/product/category/domain/repositories/category.repository';
import { CategoryTypeOrmQuery } from '@/core/product/category/infra/database/typeorm/queries/category.query';
import { CategoryTypeOrmRepository } from '@/core/product/category/infra/database/typeorm/repositories/category-typeorm.repository';
import { CategorySchema } from '@/core/product/category/infra/database/typeorm/schemas/category.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryController } from './controllers/category.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CategorySchema]), DatabaseModule],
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
  ],
})
export class CategoryModule {}
