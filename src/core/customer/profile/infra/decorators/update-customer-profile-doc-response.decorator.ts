import { CustomerProfilePresenter } from '@/core/customer/profile/infra/presenters/customer-profile.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function UpdateCustomerProfileDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It updates the logged customer's profile",
      },
      success: {
        status: 200,
        type: CustomerProfilePresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body OR invalid entity attributes',
        },
        {
          status: 404,
          description: 'Customer not found',
        },
        {
          status: 409,
          description: 'Email already in use by another customer',
        },
      ],
    }),
  );
}
