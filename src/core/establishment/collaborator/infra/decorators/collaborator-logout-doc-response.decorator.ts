import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CollaboratorLogoutDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It does the collaborator logout, clearing the auth cookies',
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
      ],
    }),
  );
}
