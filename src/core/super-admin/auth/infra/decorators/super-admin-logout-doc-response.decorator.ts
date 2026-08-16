import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function SuperAdminLogoutDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It does the super admin logout, clearing the auth cookies',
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
        {
          status: 403,
          description: 'Authenticated user does not have the super-admin role',
        },
      ],
    }),
  );
}
