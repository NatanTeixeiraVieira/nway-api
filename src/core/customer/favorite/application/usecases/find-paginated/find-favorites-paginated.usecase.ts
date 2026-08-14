import { FavoriteQuery } from '@/core/customer/favorite/application/queries/favorite.query';
import { computeActivePromotion } from '@/core/product-catalog/product/application/services/compute-active-promotion';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  pagination: PaginationParams;
};

export type FindFavoritesPaginatedOutputItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  finalPrice: number;
  discountPercent: number | null;
  mainImageUrl: string | null;
  canBeReviewed: boolean;
  averageRating: number | null;
  reviewCount: number;
  categories: { id: string; name: string }[];
  establishmentSlug: string;
};

export type FindFavoritesPaginatedOutput = {
  items: FindFavoritesPaginatedOutputItem[];
  meta: {
    itemCount: number;
    totalItems: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
};

export class FindFavoritesPaginatedUseCase implements UseCase<
  Input,
  FindFavoritesPaginatedOutput
> {
  constructor(
    private readonly favoriteQuery: FavoriteQuery,
    private readonly storageService: StorageService,
    private readonly productReviewQuery: ProductReviewQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({ pagination }: Input): Promise<FindFavoritesPaginatedOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);

    const favorites = await this.favoriteQuery.findFavoritesPaginated(
      customerId,
      pagination,
    );

    const reviewableIds = favorites.items
      .filter((item) => item.canBeReviewed)
      .map((item) => Id.ensure(item.id));

    const ratingSummaries =
      await this.productReviewQuery.findRatingSummaries(reviewableIds);

    return {
      ...favorites,
      items: favorites.items.map((item) => {
        const activePromotion = computeActivePromotion(item);
        const ratingSummary = ratingSummaries.get(item.id);

        return {
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          finalPrice: activePromotion?.finalPrice ?? item.price,
          discountPercent: activePromotion?.discountPercent ?? null,
          mainImageUrl: item.mainImagePath
            ? this.storageService.getUrl(item.mainImagePath)
            : null,
          canBeReviewed: item.canBeReviewed,
          averageRating: item.canBeReviewed
            ? (ratingSummary?.averageRating ?? 0)
            : null,
          reviewCount: item.canBeReviewed
            ? (ratingSummary?.reviewCount ?? 0)
            : 0,
          categories: item.categories,
          establishmentSlug: item.establishmentSlug,
        };
      }),
    };
  }
}
