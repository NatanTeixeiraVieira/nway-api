import { CustomerAddressPresenter } from '@/core/customer/customer-addresses/infra/presenters/customer-address.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function UpdateCustomerAddressDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It updates a logged customer's delivery address",
      },
      success: {
        status: 200,
        type: CustomerAddressPresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 404,
          description: 'Customer address not found OR city not found',
        },
      ],
    }),
  );
}
