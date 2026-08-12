import { CreateOrderPresenter } from '@/core/order/order/infra/presenters/create-order.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CreateOrderDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It creates an order from the customer's cart, clearing the cart on success",
      },
      success: {
        status: 201,
        type: CreateOrderPresenter,
      },
      responses: [
        {
          status: 400,
          description: 'No delivery address was provided or resolved',
        },
        {
          status: 404,
          description:
            'Cart is empty, city not found, payment method not found or system status not found',
        },
        {
          status: 409,
          description:
            'Delivery is not available for the resolved address (outside every delivery-radius tier)',
        },
        {
          status: 422,
          description: 'Validation error',
        },
      ],
    }),
  );
}
