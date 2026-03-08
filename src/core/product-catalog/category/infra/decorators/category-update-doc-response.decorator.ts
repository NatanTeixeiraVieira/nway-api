import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CategoryUpdateDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It updates a category',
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
          description: 'Category not found',
        },
        {
          status: 409,
          description: 'Category name to update already exists',
        },
      ],
    }),
  );
}
