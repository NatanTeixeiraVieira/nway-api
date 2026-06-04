import { FindEstablishmentPagesPresenter } from '@/core/personalization/page/infra/presenters/find-all-establishment-pages.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function FindEstablishmentPagesDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It finds establishment pages',
      },
      success: {
        status: 200,
        type: FindEstablishmentPagesPresenter,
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
