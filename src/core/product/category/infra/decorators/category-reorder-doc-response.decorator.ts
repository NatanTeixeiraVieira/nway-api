import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CategoryReorderDocResponse() {
  return applyDecorators(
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
