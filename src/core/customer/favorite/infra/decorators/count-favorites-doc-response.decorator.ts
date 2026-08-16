import { CountFavoritesPresenter } from '@/core/customer/favorite/infra/presenters/count-favorites.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function CountFavoritesDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary:
          "It returns the total count of the logged customer's favorited products",
      },
      success: {
        status: 200,
        type: CountFavoritesPresenter,
      },
    }),
  );
}
