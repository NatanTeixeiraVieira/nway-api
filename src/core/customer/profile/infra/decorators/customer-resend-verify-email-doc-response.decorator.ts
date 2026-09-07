import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CustomerResendVerifyEmailDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary:
          'Requests a new email verification link. Always responds with 200, whether or not the email exists or is already verified.',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 422,
          description: 'Entity validation errors',
        },
      ],
    }),
  );
}
