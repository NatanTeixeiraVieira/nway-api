import { FindPublishedProductByIdPresenter } from '@/core/product-catalog/product/infra/presenters/find-published-product-by-id.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function FindPublishedProductByIdDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary:
          'It finds one published product by ID, along with its related products',
      },
      success: {
        status: 200,
        type: FindPublishedProductByIdPresenter,
      },
      responses: [
        {
          status: 404,
          description: 'Product not found',
        },
      ],
    }),
  );
}
