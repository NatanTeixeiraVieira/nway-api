import { CreatePagePresenter } from '@/core/personalization/page/infra/presenters/create-page.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function PageCreateDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It creates a page',
      },
      success: {
        status: 201,
        type: CreatePagePresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 409,
          description: 'Page already exists',
        },
      ],
    }),
  );
}
