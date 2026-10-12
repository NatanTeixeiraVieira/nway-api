import { FindCollaboratorMePresenter } from '@/core/establishment/collaborator/infra/presenters/find-collaborator-me.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CollaboratorFindMeDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds the logged collaborator profile',
      },
      success: {
        status: 200,
        type: FindCollaboratorMePresenter,
      },
      responses: [
        {
          status: 401,
          description: 'Unauthenticated',
        },
        {
          status: 404,
          description: 'Collaborator not found',
        },
      ],
    }),
  );
}
