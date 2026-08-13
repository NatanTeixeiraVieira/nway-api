import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CancelOrderDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It cancels a customer's order, preserving its current status and recording the cancellation reason and timestamp",
      },
      success: {
        status: 204,
      },
      responses: [
        {
          status: 404,
          description: 'Order not found or does not belong to the customer',
        },
        {
          status: 409,
          description:
            'Order is already canceled, or its current status does not allow cancellation',
        },
        {
          status: 422,
          description: 'Validation error',
        },
      ],
    }),
  );
}
