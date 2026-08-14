import { ProductReviewPresenter } from '@/core/product-catalog/product-review/infra/presenters/product-review.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CreateProductReviewDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          'It creates a review for a product on behalf of the logged customer',
      },
      success: {
        status: 201,
        type: ProductReviewPresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 400,
          description:
            'The customer is not eligible to review this product (no delivered order containing it, or the product cannot be reviewed)',
        },
        {
          status: 409,
          description: 'The customer already reviewed this product',
        },
      ],
    }),
  );
}
