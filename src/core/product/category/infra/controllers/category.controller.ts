import { CreateCategoryUseCase } from '@/core/product/category/application/usecases/create-category/create-category.usecase';
import { CategoryCreateDocResponse } from '@/core/product/category/infra/decorators/category-create-doc-response.decorator';
import { CreateCategoryDto } from '@/core/product/category/infra/dtos/create-category.dto';
import { CreateCategoryPresenter } from '@/core/product/category/infra/presenters/create-category.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, Post } from '@nestjs/common';

@Controller('category')
export class CategoryController {
  constructor(private readonly createCategoryUseCase: CreateCategoryUseCase) {}

  @CategoryCreateDocResponse()
  @Post()
  @Permission(Permissions.CREATE_CATEGORY)
  async createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CreateCategoryPresenter> {
    const output = await this.createCategoryUseCase.execute(createCategoryDto);
    return new CreateCategoryPresenter(output);
  }
}
