import { FavoriteErrorCodeApp } from '@/core/customer/favorite/application/error/code/favorite-error-code-app';
import { FavoriteProductQuery } from '@/core/customer/favorite/application/queries/favorite-product.query';
import { FavoriteItem } from '@/core/customer/favorite/domain/entities/favorite-item.aggregate';
import { FavoriteItemRepository } from '@/core/customer/favorite/domain/repositories/favorite-item.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  productId: string;
};

type Output = {
  isFavorited: boolean;
};

export class ToggleFavoriteUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly favoriteItemRepository: FavoriteItemRepository,
    private readonly favoriteProductQuery: FavoriteProductQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ productId }: Input): Promise<Output> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);
    const productIdVo = Id.ensure(productId);

    const product = await this.favoriteProductQuery.findById(productIdVo);

    if (!product || !product.active) {
      throw new NotFoundError(FavoriteErrorCodeApp.PRODUCT_NOT_FOUND);
    }

    const existingFavorite =
      await this.favoriteItemRepository.findByCustomerIdAndProductId(
        customerId,
        productIdVo,
      );

    return this.uow.do(async () => {
      if (existingFavorite) {
        await this.favoriteItemRepository.delete(existingFavorite);
        return { isFavorited: false };
      }

      await this.favoriteItemRepository.create(
        FavoriteItem.create({ customerId, productId: productIdVo }),
      );

      return { isFavorited: true };
    });
  }
}
