import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CustomerConfirmEmailDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'Confirms a customer email using a valid verification token',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 404,
          description: 'Customer is not found',
        },
        {
          status: 409,
          description: 'Email verification token is invalid or expired',
        },
        {
          status: 422,
          description: 'Entity validation errors',
        },
      ],
    }),
  );
}
