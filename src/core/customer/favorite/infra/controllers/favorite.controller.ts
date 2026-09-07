import { AuthContext } from '@/shared/infra/auth/decorators/auth-context.decorator';
import { CountFavoritesUseCase } from '@/core/customer/favorite/application/usecases/count/count-favorites.usecase';
import { FindFavoritesPaginatedUseCase } from '@/core/customer/favorite/application/usecases/find-paginated/find-favorites-paginated.usecase';
import { ToggleFavoriteUseCase } from '@/core/customer/favorite/application/usecases/toggle/toggle-favorite.usecase';
import { CountFavoritesDocResponse } from '@/core/customer/favorite/infra/decorators/count-favorites-doc-response.decorator';
import { FindFavoritesDocResponse } from '@/core/customer/favorite/infra/decorators/find-favorites-doc-response.decorator';
import { ToggleFavoriteDocResponse } from '@/core/customer/favorite/infra/decorators/toggle-favorite-doc-response.decorator';
import { CountFavoritesPresenter } from '@/core/customer/favorite/infra/presenters/count-favorites.presenter';
import { FindFavoritesPaginatedPresenter } from '@/core/customer/favorite/infra/presenters/find-favorites-paginated.presenter';
import { ToggleFavoritePresenter } from '@/core/customer/favorite/infra/presenters/toggle-favorite.presenter';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import {
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';

@AuthContext('customer')
@Controller('customer/favorites')
export class FavoriteController {
  constructor(
    private readonly toggleFavoriteUseCase: ToggleFavoriteUseCase,
    private readonly findFavoritesPaginatedUseCase: FindFavoritesPaginatedUseCase,
    private readonly countFavoritesUseCase: CountFavoritesUseCase,
  ) {}

  @ToggleFavoriteDocResponse()
  @HttpCode(HttpStatus.OK)
  @Post('/items/:productId/toggle')
  async toggle(
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<ToggleFavoritePresenter> {
    const output = await this.toggleFavoriteUseCase.execute({ productId });
    return new ToggleFavoritePresenter(output);
  }

  @FindFavoritesDocResponse()
  @Get()
  async findAll(
    @Query() pagination: PaginationQueryDto,
  ): Promise<FindFavoritesPaginatedPresenter> {
    const output = await this.findFavoritesPaginatedUseCase.execute({
      pagination,
    });
    return new FindFavoritesPaginatedPresenter(output);
  }

  @CountFavoritesDocResponse()
  @Get('/count')
  async count(): Promise<CountFavoritesPresenter> {
    const output = await this.countFavoritesUseCase.execute();
    return new CountFavoritesPresenter(output);
  }
}
