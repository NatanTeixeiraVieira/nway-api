import { CartDeliveryQuotePresenter } from '@/core/customer/cart/infra/presenters/cart-delivery-quote.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function GetCartDeliveryQuoteDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It computes the delivery price for the cart's establishment using the customer default address or, without one, the informed postal code",
      },
      success: {
        status: 200,
        type: CartDeliveryQuotePresenter,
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
