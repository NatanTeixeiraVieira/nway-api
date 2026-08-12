import { FindActivePaymentMethodsForCustomerPresenter } from '@/core/order/payment-method/infra/presenters/find-active-payment-methods-for-customer.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function FindActivePaymentMethodsForCustomerDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It lists the active payment methods accepted by the cart's establishment",
      },
      success: {
        status: 200,
        type: FindActivePaymentMethodsForCustomerPresenter,
      },
      responses: [
        {
          status: 404,
          description: 'Cart is empty',
        },
      ],
    }),
  );
}
