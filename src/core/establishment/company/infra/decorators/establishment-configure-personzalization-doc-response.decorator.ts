import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function EstablishmentConfigurePersonalizationDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It configures personalizations in establishment',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body',
        },
        {
          status: 404,
          description:
            'The establishment is not found OR the font is not found',
        },
      ],
    }),
  );
}
