import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CategoryDeleteDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It deletes a category',
      },
      success: {
        status: 204,
        type: undefined,
      },
      responses: [
        {
          status: 401,
          description: 'Logged user not found',
        },
        {
          status: 404,
          description: 'Category not found',
        },
        {
          status: 422,
          description: 'Invalid entity attributes',
        },
      ],
    }),
  );
}
