import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CustomerLogoutDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It does the customer logout, clearing the auth cookies',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 401,
          description: 'Unauthenticated',
        },
      ],
    }),
  );
}
