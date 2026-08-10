import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function RemoveCartItemDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It removes a product from the logged customer's cart",
      },
      success: {
        status: 204,
        type: undefined,
      },
      responses: [
        {
          status: 404,
          description: 'Cart item not found',
        },
      ],
    }),
  );
}
