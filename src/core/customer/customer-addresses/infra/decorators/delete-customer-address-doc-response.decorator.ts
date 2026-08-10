import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function DeleteCustomerAddressDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It removes a logged customer's delivery address",
      },
      success: {
        status: 204,
        type: undefined,
      },
      responses: [
        {
          status: 404,
          description: 'Customer address not found',
        },
      ],
    }),
  );
}
