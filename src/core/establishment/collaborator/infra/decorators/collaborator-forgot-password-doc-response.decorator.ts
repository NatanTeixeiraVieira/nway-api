import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CollaboratorForgotPasswordDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary:
          'Requests a password reset email. Always responds with 200, whether or not the email exists.',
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
