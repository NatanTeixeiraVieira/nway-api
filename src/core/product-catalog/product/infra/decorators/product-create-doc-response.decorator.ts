import { CreateProductPresenter } from '@/core/product-catalog/product/infra/presenters/create-product.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function ProductCreateDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It creates a product',
      },
      success: {
        status: 201,
        type: CreateProductPresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body',
        },
        {
          status: 409,
          description: 'Product already exists',
        },
        {
          status: 404,
          description: 'Some category was not found',
        },
      ],
    }),
  );
}
