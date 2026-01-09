import { RegisterEstablishmentPresenter } from '@/core/establishment/company/infra/presenters/register-establishment.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function EstablishmentRegisterDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It registers an establishment account',
      },
      success: {
        status: 201,
        type: RegisterEstablishmentPresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body',
        },
      ],
    }),
  );
}
