import { FindProductsPaginatedPresenter } from '@/core/product-catalog/product/infra/presenters/find-products-paginated.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function ProductFindProductsPaginatedDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: 'It finds one products by ID',
      },
      success: {
        status: 200,
        type: FindProductsPaginatedPresenter,
      },
    }),
  );
}
