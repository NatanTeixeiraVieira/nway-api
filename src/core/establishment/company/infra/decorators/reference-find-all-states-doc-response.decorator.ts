import { FindAllFontsPresenter } from '@/core/establishment/company/infra/presenters/find-all-fonts.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function ReferenceFindAllFontsDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds all fonts',
      },
      success: {
        status: 200,
        type: FindAllFontsPresenter,
      },
    }),
  );
}
