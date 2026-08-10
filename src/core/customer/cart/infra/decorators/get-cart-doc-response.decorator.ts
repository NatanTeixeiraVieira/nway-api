import { CartPresenter } from '@/core/customer/cart/infra/presenters/cart.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function GetCartDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It returns the logged customer's cart",
      },
      success: {
        status: 200,
        type: CartPresenter,
      },
    }),
  );
}
