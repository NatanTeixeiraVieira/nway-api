import { RequiresEditLockDoc } from '@/core/establishment/edit-lock/infra/decorators/edit-lock-doc-response.decorator';
import { EditSessionId } from '@/core/establishment/edit-lock/infra/decorators/edit-session-id.decorator';
import { AuthContext } from '@/shared/infra/auth/decorators/auth-context.decorator';
import { CreateProductUseCase } from '@/core/product-catalog/product/application/usecases/create/create-product.usecase';
import { FindProductByIdUseCase } from '@/core/product-catalog/product/application/usecases/find-by-id/find-product-by-id.usecase';
import { FindPriceRangeUseCase } from '@/core/product-catalog/product/application/usecases/find-price-range/find-price-range.usecase';
import { FindProductsPaginatedUseCase } from '@/core/product-catalog/product/application/usecases/find-paginated/find-products-paginated.usecase';
import { FindPublishedProductByIdUseCase } from '@/core/product-catalog/product/application/usecases/find-published-product-by-id/find-published-product-by-id.usecase';
import { SearchPublishedProductsUseCase } from '@/core/product-catalog/product/application/usecases/search-published-products/search-published-products.usecase';
import { UpdateProductUseCase } from '@/core/product-catalog/product/application/usecases/update/update-product.usecase';
import { ProductCreateDocResponse } from '@/core/product-catalog/product/infra/decorators/product-create-doc-response.decorator';
import { ProductFindByIdDocResponse } from '@/core/product-catalog/product/infra/decorators/product-find-all-products-paginated-doc-response.decorator';
import { ProductFindProductsPaginatedDocResponse } from '@/core/product-catalog/product/infra/decorators/product-product-by-id-doc-response.decorator';
import { ProductUpdateDocResponse } from '@/core/product-catalog/product/infra/decorators/product-update-doc-response.decorator';
import { FindPublishedProductByIdDocResponse } from '@/core/product-catalog/product/infra/decorators/find-published-product-by-id-doc-response.decorator';
import { CreateProductMultipartDto } from '@/core/product-catalog/product/infra/dtos/create-product.dto';
import { FindProductsPaginatedQueryDto } from '@/core/product-catalog/product/infra/dtos/find-products-paginated.dto';
import { SearchProductsQueryDto } from '@/core/product-catalog/product/infra/dtos/search-products.dto';
import { UpdateProductMultipartDto } from '@/core/product-catalog/product/infra/dtos/update-product.dto';
import { CreateProductPresenter } from '@/core/product-catalog/product/infra/presenters/create-product.presenter';
import { FindPriceRangePresenter } from '@/core/product-catalog/product/infra/presenters/find-price-range.presenter';
import { FindProductByIdPresenter } from '@/core/product-catalog/product/infra/presenters/find-product-by-id.presenter';
import { FindProductsPaginatedPresenter } from '@/core/product-catalog/product/infra/presenters/find-products-paginated.presenter';
import { FindPublishedProductByIdPresenter } from '@/core/product-catalog/product/infra/presenters/find-published-product-by-id.presenter';
import { SearchPublishedProductsPresenter } from '@/core/product-catalog/product/infra/presenters/search-published-products.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Multipart } from '@/shared/infra/decorators/common/multipart.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';

@Controller('product')
export class ProductController {
  constructor(
    private readonly findProductsPaginatedUseCase: FindProductsPaginatedUseCase,
    private readonly FindProductByIdUseCase: FindProductByIdUseCase,
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly searchPublishedProductsUseCase: SearchPublishedProductsUseCase,
    private readonly findPriceRangeUseCase: FindPriceRangeUseCase,
    private readonly findPublishedProductByIdUseCase: FindPublishedProductByIdUseCase,
  ) {}

  @AuthContext('customer')
  @Public()
  @Get('/establishment/:establishmentId/search')
  async searchPublishedProducts(
    @Param('establishmentId', ParseUUIDPipe) establishmentId: string,
    @Query() dto: SearchProductsQueryDto,
  ): Promise<SearchPublishedProductsPresenter> {
    const { page, limit, orderBy, orderDirection, ...options } = dto;

    const output = await this.searchPublishedProductsUseCase.execute({
      establishmentId,
      options,
      pagination: { page, limit, orderBy, orderDirection },
    });

    return new SearchPublishedProductsPresenter(output);
  }

  @Public()
  @Get('/establishment/:establishmentId/price-range')
  async findPriceRange(
    @Param('establishmentId', ParseUUIDPipe) establishmentId: string,
  ): Promise<FindPriceRangePresenter | null> {
    const output = await this.findPriceRangeUseCase.execute({
      establishmentId,
    });

    return output ? new FindPriceRangePresenter(output) : null;
  }

  @FindPublishedProductByIdDocResponse()
  @AuthContext('customer')
  @Public()
  @Get('/establishment/:establishmentId/:productId')
  async findPublishedProductById(
    @Param('establishmentId', ParseUUIDPipe) establishmentId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<FindPublishedProductByIdPresenter> {
    const output = await this.findPublishedProductByIdUseCase.execute({
      establishmentId,
      productId,
    });

    return new FindPublishedProductByIdPresenter(output);
  }

  @ProductFindProductsPaginatedDocResponse()
  @Permission(Permissions.PRODUCT_FIND_ALL_PAGINATED)
  @Get()
  async findProductsPaginated(
    @Query() query: FindProductsPaginatedQueryDto,
  ): Promise<FindProductsPaginatedPresenter> {
    const { page, limit, orderBy, orderDirection, ...filters } = query;

    const output = await this.findProductsPaginatedUseCase.execute({
      pagination: { page, limit, orderBy, orderDirection },
      filters,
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
  async createProduct(
    @Body() createProductDto: CreateProductMultipartDto,
  ): Promise<CreateProductPresenter> {
    const output = await this.createProductUseCase.execute({
      ...createProductDto.dto,
      images: createProductDto.images,
    });

    return new CreateProductPresenter(output);
  }

  @ProductUpdateDocResponse()
  @RequiresEditLockDoc()
  @Permission(Permissions.PRODUCT_UPDATE)
  @Multipart()
  @Put('/:id')
  async updateProduct(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductMultipartDto,
    @EditSessionId() editSessionId?: string,
  ): Promise<void> {
    await this.updateProductUseCase.execute({
      ...updateProductDto.dto,
      id,
      editSessionId,
      images: updateProductDto.images,
    });
  }
}
