import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function SuperAdminRefreshTokenDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It does the super admin refresh token',
      },
      success: {
        status: 200,
        type: undefined,
      },
      responses: [
        {
          status: 401,
          description:
            'Invalid refresh token OR error in refresh token generation',
        },
        {
          status: 429,
          description: 'Too many refresh attempts',
        },
      ],
    }),
  );
}
