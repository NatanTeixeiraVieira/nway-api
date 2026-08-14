import { ProductReviewPresenter } from '@/core/product-catalog/product-review/infra/presenters/product-review.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function UpdateProductReviewDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It updates the logged customer's own product review",
      },
      success: {
        status: 200,
        type: ProductReviewPresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 404,
          description:
            'Review not found OR does not belong to the logged customer',
        },
      ],
    }),
  );
}
