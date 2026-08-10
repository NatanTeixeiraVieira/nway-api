import { CustomerAddressPresenter } from '@/core/customer/customer-addresses/infra/presenters/customer-address.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CreateCustomerAddressDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It creates a delivery address for the logged customer',
      },
      success: {
        status: 201,
        type: CustomerAddressPresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 404,
          description: 'City not found',
        },
      ],
    }),
  );
}
