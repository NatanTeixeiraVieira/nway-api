import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function DeleteProductReviewDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It removes the logged customer's own product review",
      },
      success: {
        status: 204,
      },
      responses: [
        {
          status: 404,
          description:
            'Review not found OR does not belong to the logged customer',
        },
      ],
    }),
  );
}
