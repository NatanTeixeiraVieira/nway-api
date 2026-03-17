import { CreateProductUseCase } from '@/core/product-catalog/product/application/usecases/create/create-product.usecase';
import { FindProductByIdUseCase } from '@/core/product-catalog/product/application/usecases/find-by-id/find-product-by-id.usecase';
import { FindProductsPaginatedUseCase } from '@/core/product-catalog/product/application/usecases/find-paginated/find-products-paginated.usecase';
import { ProductCreateDocResponse } from '@/core/product-catalog/product/infra/decorators/product-create-doc-response.decorator';
import { ProductFindByIdDocResponse } from '@/core/product-catalog/product/infra/decorators/product-find-all-products-paginated-doc-response.decorator';
import { ProductFindProductsPaginatedDocResponse } from '@/core/product-catalog/product/infra/decorators/product-product-by-id-doc-response.decorator';
import { CreateProductMultipartDto } from '@/core/product-catalog/product/infra/dtos/create-product.dto';
import { CreateProductPresenter } from '@/core/product-catalog/product/infra/presenters/create-product.presenter';
import { FindProductByIdPresenter } from '@/core/product-catalog/product/infra/presenters/find-product-by-id.presenter';
import { FindProductsPaginatedPresenter } from '@/core/product-catalog/product/infra/presenters/find-products-paginated.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Multipart } from '@/shared/infra/decorators/common/multipart.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { Body, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';

@Controller('product')
export class ProductController {
  constructor(
    private readonly findProductsPaginatedUseCase: FindProductsPaginatedUseCase,
    private readonly FindProductByIdUseCase: FindProductByIdUseCase,
    private readonly createProductUseCase: CreateProductUseCase,
  ) {}

  @ProductFindProductsPaginatedDocResponse()
  @Permission(Permissions.PRODUCT_FIND_ALL_PAGINATED)
  @Get()
  async findProductsPaginated(
    @Query() pagination: PaginationQueryDto,
  ): Promise<FindProductsPaginatedPresenter> {
    const output = await this.findProductsPaginatedUseCase.execute({
      pagination,
    });

    return new FindProductsPaginatedPresenter(output);
  }

  @ProductFindByIdDocResponse()
  @Permission(Permissions.PRODUCT_FIND_BY_ID)
  @Get('/:id')
  async findProductById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FindProductByIdPresenter> {
    const output = await this.FindProductByIdUseCase.execute({
      id,
    });

    return new FindProductByIdPresenter(output);
  }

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
