import { FindInfosByCnpjPresenter } from '@/core/reference/infra/presenters/find-infos-by-cnpj.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function ReferenceFindInfosByCnpjDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds information by CNPJ',
      },
      success: {
        status: 200,
        type: FindInfosByCnpjPresenter,
      },
      responses: [
        {
          status: 404,
          description: 'CNPJ not found',
        },
      ],
    }),
  );
}
