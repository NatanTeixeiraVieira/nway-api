import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CustomerResetPasswordDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'Resets a customer password using a valid reset token',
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
          description: 'Reset password token is invalid or expired',
        },
        {
          status: 422,
          description: 'Entity validation errors',
        },
      ],
    }),
  );
}
