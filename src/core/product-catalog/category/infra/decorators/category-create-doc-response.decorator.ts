import { CreateCategoryPresenter } from '@/core/product-catalog/category/infra/presenters/create-category.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';

export function CategoryCreateDocResponse() {
  return applyDecorators(
    DocResponse({
      operation: {
        summary: 'It creates a category',
      },
      success: {
        status: 201,
        type: CreateCategoryPresenter,
      },
      responses: [
        {
          status: 422,
          description: 'Invalid request body',
        },
        {
          status: 409,
          description: 'Category already exists',
        },
      ],
    }),
  );
}
