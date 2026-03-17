import { FindProductByIdPresenter } from '@/core/product-catalog/product/infra/presenters/find-product-by-id.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function ProductFindByIdDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It finds all products paginated',
      },
      success: {
        status: 200,
        type: FindProductByIdPresenter,
      },
      responses: [
        {
          status: 404,
          description: 'Product not found by provided ID',
        },
      ],
    }),
  );
}
