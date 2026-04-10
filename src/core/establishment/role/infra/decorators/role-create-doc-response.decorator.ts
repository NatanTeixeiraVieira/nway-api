import { CreateRolePresenter } from '@/core/establishment/role/infra/presenters/create-role.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function RoleCreateDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It creates a role',
      },
      success: {
        status: 201,
        type: CreateRolePresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 409,
          description: 'Role already exists',
        },
      ],
    }),
  );
}
