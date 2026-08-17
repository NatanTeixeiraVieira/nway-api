import {
  ProductQuery,
  SearchPublishedProductsItem,
  SearchPublishedProductsOptions,
} from '@/core/product-catalog/product/application/queries/product.query';
import { computeActivePromotion } from '@/core/product-catalog/product/application/services/compute-active-promotion';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { FavoriteQuery } from '@/core/customer/favorite/application/queries/favorite.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
  options: SearchPublishedProductsOptions;
  pagination: PaginationParams;
};

export type SearchPublishedProductsOutputItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  finalPrice: number;
  discountPercent: number | null;
  showOriginalPrice: boolean;
  mainImageUrl: string | null;
  canBeReviewed: boolean;
  averageRating: number | null;
  reviewCount: number;
  categories: SearchPublishedProductsItem['categories'];
  isFavorited: boolean;
};

export type SearchPublishedProductsOutput = {
  items: SearchPublishedProductsOutputItem[];
  meta: {
    itemCount: number;
    totalItems: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
};

export class SearchPublishedProductsUseCase implements UseCase<
  Input,
  SearchPublishedProductsOutput
> {
  constructor(
    private readonly productQuery: ProductQuery,
    private readonly storageService: StorageService,
    private readonly productReviewQuery: ProductReviewQuery,
    private readonly favoriteQuery: FavoriteQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({
    establishmentId,
    options,
    pagination,
  }: Input): Promise<SearchPublishedProductsOutput> {
    const products = await this.productQuery.searchPublishedProducts(
      Id.ensure(establishmentId),
      options,
      pagination,
    );

    const reviewableIds = products.items
      .filter((item) => item.canBeReviewed)
      .map((item) => Id.ensure(item.id));

    const ratingSummaries =
      await this.productReviewQuery.findRatingSummaries(reviewableIds);

    let customerId: Id | undefined;

    try {
      const loggedUser = this.loggedUserService.getLoggedUser(
        Contexts.CUSTOMER,
      );
      customerId = Id.ensure(loggedUser.id);
    } catch {
      customerId = undefined;
    }

    const favoritedProductIds = customerId
      ? await this.favoriteQuery.findFavoritedProductIds(
          customerId,
          products.items.map((item) => Id.ensure(item.id)),
        )
      : new Set<string>();

    return {
      ...products,
      items: products.items.map((item) => {
        const activePromotion = computeActivePromotion(item);
        const ratingSummary = ratingSummaries.get(item.id);

        return {
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          finalPrice: activePromotion?.finalPrice ?? item.price,
          discountPercent: activePromotion?.discountPercent ?? null,
          showOriginalPrice: activePromotion
            ? item.promotionShowOriginal
            : false,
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
          isFavorited: favoritedProductIds.has(item.id),
        };
      }),
    };
  }
}
