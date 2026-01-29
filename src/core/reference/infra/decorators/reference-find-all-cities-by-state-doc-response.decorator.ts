import { FindAllCitiesByStatePresenter } from '@/core/reference/infra/presenters/find-cities-by-state.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function ReferenceFindAllCitiesByStateDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds all cities by state id',
      },
      success: {
        status: 200,
        type: FindAllCitiesByStatePresenter,
      },
    }),
  );
}
