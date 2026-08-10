import { FindCustomerAddressesPresenter } from '@/core/customer/customer-addresses/infra/presenters/find-customer-addresses.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function FindCustomerAddressesDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It lists the logged customer's delivery addresses",
      },
      success: {
        status: 200,
        type: FindCustomerAddressesPresenter,
      },
    }),
  );
}
