import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CollaboratorResendVerifyEmailCodeDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary:
          'Generates a new email verification code and resends the activation email, subject to a cooldown since the last code sent.',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 404,
          description: 'Collaborator not found',
        },
        {
          status: 422,
          description:
            'Resend cooldown still active, or email already verified',
        },
      ],
    }),
  );
}
