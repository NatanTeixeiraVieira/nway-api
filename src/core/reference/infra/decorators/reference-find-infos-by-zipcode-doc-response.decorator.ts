import { FindInfosByPostalCodePresenter } from '@/core/reference/infra/presenters/find-infos-by-postal-code.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function ReferenceFindInfosByPostalCodeDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds information by postal code',
      },
      success: {
        status: 201,
        type: FindInfosByPostalCodePresenter,
      },
      responses: [
        {
          status: 404,
          description: 'Postal code not found',
        },
      ],
    }),
  );
}
