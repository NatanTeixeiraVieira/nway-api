import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function SuperAdminLoginDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It does the super admin login',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 401,
          description: 'Invalid email or password',
        },
        {
          status: 422,
          description: 'Entity validation errors',
        },
        {
          status: 429,
          description: 'Too many login attempts',
        },
      ],
    }),
  );
}
