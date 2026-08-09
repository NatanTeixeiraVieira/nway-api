import { FindOneEstablishmentPagePresenter } from '@/core/personalization/page/infra/presenters/find-one-establishment-page.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function FindPublishedPageBySlugDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds one published page of an establishment by its slug',
      },
      success: {
        status: 200,
        type: FindOneEstablishmentPagePresenter,
      },
      responses: [
        {
          status: 404,
          description: 'Page not found',
        },
      ],
    }),
  );
}
