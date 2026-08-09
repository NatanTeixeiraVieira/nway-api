import { FindEstablishmentBySlugPresenter } from '@/core/establishment/company/infra/presenters/find-establishment-by-slug.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function FindEstablishmentBySlugDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds an establishment by its slug',
      },
      success: {
        status: 200,
        type: FindEstablishmentBySlugPresenter,
      },
      responses: [
        {
          status: 404,
          description: 'Establishment not found',
        },
      ],
    }),
  );
}
