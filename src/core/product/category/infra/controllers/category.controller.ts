import { CreateCategoryUseCase } from '@/core/product/category/application/usecases/create-category/create-category.usecase';
import { UpdateCategoryUseCase } from '@/core/product/category/application/usecases/update-category/update-category.usecase';
import { CategoryCreateDocResponse } from '@/core/product/category/infra/decorators/category-create-doc-response.decorator';
import { CategoryUpdateDocResponse } from '@/core/product/category/infra/decorators/category-update-doc-response.decorator';
import { CreateCategoryDto } from '@/core/product/category/infra/dtos/create-category.dto';
import { UpdateCategoryDto } from '@/core/product/category/infra/dtos/update-category.dto';
import { CreateCategoryPresenter } from '@/core/product/category/infra/presenters/create-category.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common';

@Controller('category')
export class CategoryController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
  ) {}

  @CategoryCreateDocResponse()
  @Permission(Permissions.CREATE_CATEGORY)
  @Post()
  async createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CreateCategoryPresenter> {
    const output = await this.createCategoryUseCase.execute(createCategoryDto);
    return new CreateCategoryPresenter(output);
  }

  @CategoryUpdateDocResponse()
  @Permission(Permissions.UPDATE_CATEGORY)
  @Put('/:id')
  async updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<undefined> {
    await this.updateCategoryUseCase.execute({ ...updateCategoryDto, id });
  }
}
