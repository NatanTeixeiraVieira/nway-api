import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CollaboratorDeleteDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It deletes a collaborator',
      },
      success: {
        status: 204,
        type: undefined,
      },
      responses: [
        {
          status: 401,
          description: 'Logged user not found',
        },
        {
          status: 404,
          description: 'Collaborator not found',
        },
        {
          status: 422,
          description: 'Invalid entity attributes',
        },
      ],
    }),
  );
}
