import { FindMyReviewStatusPresenter } from '@/core/product-catalog/product-review/infra/presenters/find-my-review-status.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function FindMyReviewStatusDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It finds the logged customer's own review for a product, and whether they are eligible to create one",
      },
      success: {
        status: 200,
        type: FindMyReviewStatusPresenter,
      },
    }),
  );
}
