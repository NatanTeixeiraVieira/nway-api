import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CustomerDeactivateAccountDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary:
          "Deactivates the logged-in customer's account, blocking future access until they log in again",
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 401,
          description: 'Unauthenticated',
        },
        {
          status: 404,
          description: 'Customer not found',
        },
      ],
    }),
  );
}
