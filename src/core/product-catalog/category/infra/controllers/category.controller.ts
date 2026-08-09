import { CreateCategoryUseCase } from '@/core/product-catalog/category/application/usecases/create-category/create-category.usecase';
import { DeleteCategoryUseCase } from '@/core/product-catalog/category/application/usecases/delete-category/delete-category.usecase';
import { FindCategoryProductsUseCase } from '@/core/product-catalog/category/application/usecases/find-category-products/find-category-products.usecase';
import { FindCategoriesPaginatedUseCase } from '@/core/product-catalog/category/application/usecases/find-paginated/find-categories-paginated.usecase';
import { FindPublicCategoriesUseCase } from '@/core/product-catalog/category/application/usecases/find-public-categories/find-public-categories.usecase';
import { ReorderCategoryUseCase } from '@/core/product-catalog/category/application/usecases/reorder-categories/reorder-categories.usecase';
import { ReorderCategoryProductsUseCase } from '@/core/product-catalog/category/application/usecases/reorder-products/reorder-products.usecase';
import { UpdateCategoryUseCase } from '@/core/product-catalog/category/application/usecases/update-category/update-category.usecase';
import { CategoryCreateDocResponse } from '@/core/product-catalog/category/infra/decorators/category-create-doc-response.decorator';
import { CategoryDeleteDocResponse } from '@/core/product-catalog/category/infra/decorators/category-delete-doc-response.decorator';
import { CategoryReorderDocResponse } from '@/core/product-catalog/category/infra/decorators/category-reorder-doc-response.decorator';
import { CategoryReorderProductsDocResponse } from '@/core/product-catalog/category/infra/decorators/category-reorder-products-doc-response.decorator';
import { CategoryUpdateDocResponse } from '@/core/product-catalog/category/infra/decorators/category-update-doc-response.decorator';
import { CreateCategoryDto } from '@/core/product-catalog/category/infra/dtos/create-category.dto';
import { ReorderCategoriesDto } from '@/core/product-catalog/category/infra/dtos/reorder-categories.dto';
import { ReorderCategoryProductsDto } from '@/core/product-catalog/category/infra/dtos/reorder-category-products.dto';
import { UpdateCategoryDto } from '@/core/product-catalog/category/infra/dtos/update-category.dto';
import { CreateCategoryPresenter } from '@/core/product-catalog/category/infra/presenters/create-category.presenter';
import { FindCategoriesPaginatedPresenter } from '@/core/product-catalog/category/infra/presenters/find-categories-paginated.presenter';
import { FindCategoryProductsPresenter } from '@/core/product-catalog/category/infra/presenters/find-category-products.presenter';
import { FindPublicCategoriesPresenter } from '@/core/product-catalog/category/infra/presenters/find-public-categories.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';

@Controller('category')
export class CategoryController {
  constructor(
    private readonly findCategoriesPaginatedUseCase: FindCategoriesPaginatedUseCase,
    private readonly findCategoryProductsUseCase: FindCategoryProductsUseCase,
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly reorderCategoryUseCase: ReorderCategoryUseCase,
    private readonly reorderCategoryProductsUseCase: ReorderCategoryProductsUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
    private readonly findPublicCategoriesUseCase: FindPublicCategoriesUseCase,
  ) {}

  @Public()
  @Get('/establishment/:establishmentId')
  async findPublicCategories(
    @Param('establishmentId', ParseUUIDPipe) establishmentId: string,
  ): Promise<FindPublicCategoriesPresenter> {
    const output = await this.findPublicCategoriesUseCase.execute({
      establishmentId,
    });

    return new FindPublicCategoriesPresenter(output);
  }

  @Permission(Permissions.CATEGORY_PRODUCTS)
  @Get('/:categoryId/products')
  async findCategoryProducts(
    @Param('categoryId') categoryId: string,
  ): Promise<FindCategoryProductsPresenter> {
    const output = await this.findCategoryProductsUseCase.execute({
      categoryId,
    });
    return new FindCategoryProductsPresenter(output);
  }

  @Permission(Permissions.CATEGORY_FIND_ALL_PAGINATED)
  @Get()
  async findCategoriesPaginated(
    @Query() paginationQuery: PaginationQueryDto,
  ): Promise<FindCategoriesPaginatedPresenter> {
    const output = await this.findCategoriesPaginatedUseCase.execute({
      pagination: paginationQuery,
    });
    return new FindCategoriesPaginatedPresenter(output);
  }

  @CategoryCreateDocResponse()
  @Permission(Permissions.CATEGORY_CREATE)
  @Post()
  async createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CreateCategoryPresenter> {
    const output = await this.createCategoryUseCase.execute(createCategoryDto);
    return new CreateCategoryPresenter(output);
  }

  @CategoryUpdateDocResponse()
  @Permission(Permissions.CATEGORY_UPDATE)
  @Put('/:id')
  async updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<void> {
    await this.updateCategoryUseCase.execute({ ...updateCategoryDto, id });
  }

  @CategoryReorderDocResponse()
  @Permission(Permissions.CATEGORY_REORDER)
  @Put('/reorder')
  async reorderCategory(
    @Body() reorderCategoryDto: ReorderCategoriesDto,
  ): Promise<void> {
    await this.reorderCategoryUseCase.execute(reorderCategoryDto.categories);
  }

  @CategoryReorderProductsDocResponse()
  @Permission(Permissions.CATEGORY_REORDER_PRODUCTS)
  @Put('/products/reorder')
  async reorderCategoryProducts(
    @Body() reorderCategoryProductsDto: ReorderCategoryProductsDto,
  ): Promise<void> {
    await this.reorderCategoryProductsUseCase.execute(
      reorderCategoryProductsDto,
    );
  }

  @CategoryDeleteDocResponse()
  @Permission(Permissions.CATEGORY_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deleteCategory(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deleteCategoryUseCase.execute({ id });
  }
}
