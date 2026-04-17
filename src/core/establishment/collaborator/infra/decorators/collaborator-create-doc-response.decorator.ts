import { CreateCollaboratorPresenter } from '@/core/establishment/collaborator/infra/presenters/create-collaborator.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CollaboratorCreateDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It creates a collaborator',
      },
      success: {
        status: 201,
        type: CreateCollaboratorPresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 409,
          description: 'Collaborator email already exists',
        },
      ],
    }),
  );
}
