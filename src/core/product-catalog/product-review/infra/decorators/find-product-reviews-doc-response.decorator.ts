import { FindProductReviewsPaginatedPresenter } from '@/core/product-catalog/product-review/infra/presenters/find-product-reviews-paginated.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function FindProductReviewsDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds the paginated reviews for a product',
      },
      success: {
        status: 200,
        type: FindProductReviewsPaginatedPresenter,
      },
    }),
  );
}
