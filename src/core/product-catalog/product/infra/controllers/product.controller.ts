import { CreateProductUseCase } from '@/core/product-catalog/product/application/usecases/create/create-product.usecase';
import { ProductCreateDocResponse } from '@/core/product-catalog/product/infra/decorators/product-create-doc-response.decorator';
import { CreateProductMultipartDto } from '@/core/product-catalog/product/infra/dtos/create-product.dto';
import { CreateProductPresenter } from '@/core/product-catalog/product/infra/presenters/create-product.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Multipart } from '@/shared/infra/decorators/common/multipart.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, Post } from '@nestjs/common';

@Controller('product')
export class ProductController {
  constructor(private readonly createProductUseCase: CreateProductUseCase) {}

  @ProductCreateDocResponse()
  @Permission(Permissions.PRODUCT_CREATE)
  @Multipart()
  @Post()
  async createProduct(@Body() createProductDto: CreateProductMultipartDto) {
    const output = await this.createProductUseCase.execute({
      ...createProductDto.dto,
      images: createProductDto.images,
    });

    return new CreateProductPresenter(output);
  }
}
