import { FindFavoritesPaginatedPresenter } from '@/core/customer/favorite/infra/presenters/find-favorites-paginated.presenter';
import { DocResponse } from '@/shared/infra/decorators/docs/doc-response.decorator';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

export function FindFavoritesDocResponse() {
  return applyDecorators(
    ApiBearerAuth(),
    DocResponse({
      operation: {
        summary: "It lists the logged customer's favorited products, paginated",
      },
      success: {
        status: 200,
        type: FindFavoritesPaginatedPresenter,
      },
    }),
  );
}
