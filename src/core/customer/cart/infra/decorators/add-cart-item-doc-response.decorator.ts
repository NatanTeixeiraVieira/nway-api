import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function AddCartItemDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It adds a product to the logged customer's cart, or increases its quantity if already present",
      },
      success: {
        status: 201,
        type: undefined,
      },
      responses: [
        {
          status: 404,
          description: 'Product not found',
        },
        {
          status: 409,
          description:
            'The cart already has items from a different establishment and `replace` was not sent',
        },
      ],
    }),
  );
}
