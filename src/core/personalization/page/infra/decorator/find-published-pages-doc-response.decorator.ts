import { FindPublishedPagesPresenter } from '@/core/personalization/page/infra/presenters/find-published-pages.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function FindPublishedPagesDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds the published pages of an establishment',
      },
      success: {
        status: 200,
        type: FindPublishedPagesPresenter,
      },
    }),
  );
}
