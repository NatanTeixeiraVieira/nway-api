import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function SetDefaultCustomerAddressDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It sets a delivery address as the logged customer's default, unmarking the previous one",
      },
      success: {
        status: 200,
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
