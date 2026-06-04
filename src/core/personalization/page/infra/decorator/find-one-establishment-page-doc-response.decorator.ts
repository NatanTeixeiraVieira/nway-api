import { FindOneEstablishmentPagePresenter } from '@/core/personalization/page/infra/presenters/find-one-establishment-page.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function FindOneEstablishmentPageDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It finds one establishment page',
      },
      success: {
        status: 200,
        type: FindOneEstablishmentPagePresenter,
      },
      responses: [
        {
          status: 401,
          description: 'Logged user not found',
        },
      ],
    }),
  );
}
