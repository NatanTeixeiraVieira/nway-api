import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CollaboratorUpdateDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It updates a collaborator',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 404,
          description:
            'Collaborator was not found by ID OR role was not found by ID',
        },
      ],
    }),
  );
}
