import { FindAllStatesPresenter } from '@/core/reference/infra/presenters/find-all-states.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function ReferenceFindAllStatesDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds all states',
      },
      success: {
        status: 200,
        type: FindAllStatesPresenter,
      },
    }),
  );
}
