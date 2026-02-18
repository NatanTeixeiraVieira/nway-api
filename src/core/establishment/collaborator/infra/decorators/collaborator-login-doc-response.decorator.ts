import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CollaboratorLoginDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It do the collaborator login email',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 404,
          description: 'Collaborator is not found',
        },
        {
          status: 422,
          description: 'Entity validation errors',
        },
      ],
    }),
  );
}
