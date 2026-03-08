import { CreateCategoryPresenter } from '@/core/product-catalog/category/infra/presenters/create-category.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function FindCategoriesPaginatedDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It finds categories paginated',
      },
      success: {
        status: 200,
        type: CreateCategoryPresenter,
      },
      responses: [
        {
          status: 401,
          description: 'Logged user not found',
        },
      ],
    }),
  );
}
