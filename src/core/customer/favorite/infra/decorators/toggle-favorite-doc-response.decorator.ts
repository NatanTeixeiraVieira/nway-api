import { ToggleFavoritePresenter } from '@/core/customer/favorite/infra/presenters/toggle-favorite.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function ToggleFavoriteDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It toggles a product in the logged customer's favorites: creates it if not favorited yet, removes it otherwise",
      },
      success: {
        status: 200,
        type: ToggleFavoritePresenter,
      },
      responses: [
        {
          status: 404,
          description: 'Product not found',
        },
      ],
    }),
  );
}
