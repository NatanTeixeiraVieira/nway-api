import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CategoryReorderDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It reorders a category list',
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
          description: 'Some category was not found',
        },
      ],
    }),
  );
}
