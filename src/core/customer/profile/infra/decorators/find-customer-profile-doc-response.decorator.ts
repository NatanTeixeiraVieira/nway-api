import { CustomerProfilePresenter } from '@/core/customer/profile/infra/presenters/customer-profile.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function FindCustomerProfileDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It finds the logged customer's profile",
      },
      success: {
        status: 200,
        type: CustomerProfilePresenter,
      },
      responses: [
        {
          status: 404,
          description: 'Customer not found',
        },
      ],
    }),
  );
}
