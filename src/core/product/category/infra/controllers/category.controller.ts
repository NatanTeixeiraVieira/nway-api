import { CreateCategoryUseCase } from '@/core/product/category/application/usecases/create-category/create-category.usecase';
import { FindCategoriesPaginatedUseCase } from '@/core/product/category/application/usecases/find-paginated/find-categories-paginated.usecase';
import { UpdateCategoryUseCase } from '@/core/product/category/application/usecases/update-category/update-category.usecase';
import { CategoryCreateDocResponse } from '@/core/product/category/infra/decorators/category-create-doc-response.decorator';
import { CategoryUpdateDocResponse } from '@/core/product/category/infra/decorators/category-update-doc-response.decorator';
import { CreateCategoryDto } from '@/core/product/category/infra/dtos/create-category.dto';
import { UpdateCategoryDto } from '@/core/product/category/infra/dtos/update-category.dto';
import { CreateCategoryPresenter } from '@/core/product/category/infra/presenters/create-category.presenter';
import { FindCategoriesPaginatedPresenter } from '@/core/product/category/infra/presenters/find-categories-paginated.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import {
  Body,
  Get,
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
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
  ) {}

  @CategoryCreateDocResponse()
  @Permission(Permissions.CATEGORY_FIND_ALL_PAGINATED)
  @Get()
  async findCategoriesPaginated(
    @Query() paginationQuery: PaginationQueryDto,
    // @Query('page', PaginationPagePipe) page: number,
    // @Query('limit', PaginationLimitPipe) limit: number,
    // @Query('orderBy', PaginationOrderByPipe) orderBy?: string,
    // @Query('orderDirection', PaginationDirectionPipe)
    // orderDirection?: PaginationOrderDirection,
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
  ): Promise<undefined> {
    await this.updateCategoryUseCase.execute({ ...updateCategoryDto, id });
  }
}
