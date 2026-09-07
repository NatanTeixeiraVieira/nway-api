import { AuthContext } from '@/shared/infra/auth/decorators/auth-context.decorator';
import { CreateProductReviewUseCase } from '@/core/product-catalog/product-review/application/usecases/create/create-product-review.usecase';
import { DeleteProductReviewUseCase } from '@/core/product-catalog/product-review/application/usecases/delete/delete-product-review.usecase';
import { FindProductReviewsPaginatedUseCase } from '@/core/product-catalog/product-review/application/usecases/find-by-product/find-product-reviews-paginated.usecase';
import { FindMyReviewStatusUseCase } from '@/core/product-catalog/product-review/application/usecases/find-my-status/find-my-review-status.usecase';
import { UpdateProductReviewUseCase } from '@/core/product-catalog/product-review/application/usecases/update/update-product-review.usecase';
import { CreateProductReviewDocResponse } from '@/core/product-catalog/product-review/infra/decorators/create-product-review-doc-response.decorator';
import { DeleteProductReviewDocResponse } from '@/core/product-catalog/product-review/infra/decorators/delete-product-review-doc-response.decorator';
import { FindMyReviewStatusDocResponse } from '@/core/product-catalog/product-review/infra/decorators/find-my-review-status-doc-response.decorator';
import { FindProductReviewsDocResponse } from '@/core/product-catalog/product-review/infra/decorators/find-product-reviews-doc-response.decorator';
import { UpdateProductReviewDocResponse } from '@/core/product-catalog/product-review/infra/decorators/update-product-review-doc-response.decorator';
import { CreateProductReviewDto } from '@/core/product-catalog/product-review/infra/dtos/create-product-review.dto';
import { FindProductReviewsQueryDto } from '@/core/product-catalog/product-review/infra/dtos/find-product-reviews-query.dto';
import { UpdateProductReviewDto } from '@/core/product-catalog/product-review/infra/dtos/update-product-review.dto';
import { FindMyReviewStatusPresenter } from '@/core/product-catalog/product-review/infra/presenters/find-my-review-status.presenter';
import { FindProductReviewsPaginatedPresenter } from '@/core/product-catalog/product-review/infra/presenters/find-product-reviews-paginated.presenter';
import { ProductReviewPresenter } from '@/core/product-catalog/product-review/infra/presenters/product-review.presenter';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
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

@AuthContext('customer')
@Controller('product-review')
export class ProductReviewController {
  constructor(
    private readonly findProductReviewsPaginatedUseCase: FindProductReviewsPaginatedUseCase,
    private readonly findMyReviewStatusUseCase: FindMyReviewStatusUseCase,
    private readonly createProductReviewUseCase: CreateProductReviewUseCase,
    private readonly updateProductReviewUseCase: UpdateProductReviewUseCase,
    private readonly deleteProductReviewUseCase: DeleteProductReviewUseCase,
  ) {}

  @FindProductReviewsDocResponse()
  @Public()
  @Get('/product/:productId')
  async findByProduct(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query() dto: FindProductReviewsQueryDto,
  ): Promise<FindProductReviewsPaginatedPresenter> {
    const { page, limit, sortBy } = dto;

    const output = await this.findProductReviewsPaginatedUseCase.execute({
      productId,
      sortBy,
      pagination: { page, limit },
    });

    return new FindProductReviewsPaginatedPresenter(output);
  }

  @FindMyReviewStatusDocResponse()
  @Get('/product/:productId/me')
  async findMyReviewStatus(
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<FindMyReviewStatusPresenter> {
    const output = await this.findMyReviewStatusUseCase.execute({ productId });

    return new FindMyReviewStatusPresenter(output);
  }

  @CreateProductReviewDocResponse()
  @HttpCode(HttpStatus.CREATED)
  @Post('/product/:productId')
  async create(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() createProductReviewDto: CreateProductReviewDto,
  ): Promise<ProductReviewPresenter> {
    const output = await this.createProductReviewUseCase.execute({
      productId,
      ...createProductReviewDto,
    });

    return new ProductReviewPresenter(output);
  }

  @UpdateProductReviewDocResponse()
  @Put('/:id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProductReviewDto: UpdateProductReviewDto,
  ): Promise<ProductReviewPresenter> {
    const output = await this.updateProductReviewUseCase.execute({
      id,
      ...updateProductReviewDto,
    });

    return new ProductReviewPresenter(output);
  }

  @DeleteProductReviewDocResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deleteProductReviewUseCase.execute({ id });
  }
}
