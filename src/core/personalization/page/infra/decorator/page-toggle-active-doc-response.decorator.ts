import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function PageToggleActiveDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It activates or deactivates a page',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 400,
          description: 'Page content is still empty',
        },
        {
          status: 401,
          description: 'Logged user not found',
        },
        {
          status: 404,
          description: 'Page not found',
        },
        {
          status: 422,
          description: 'Invalid entity attributes',
        },
      ],
    }),
  );
}
