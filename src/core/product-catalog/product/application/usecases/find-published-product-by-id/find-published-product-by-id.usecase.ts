import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import { ProductQuery } from '@/core/product-catalog/product/application/queries/product.query';
import { computeActivePromotion } from '@/core/product-catalog/product/application/services/compute-active-promotion';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { FavoriteQuery } from '@/core/customer/favorite/application/queries/favorite.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
  productId: string;
};

export type FindPublishedProductByIdOutputImage = {
  id: string;
  imageUrl: string;
  position: number;
};

export type FindPublishedProductByIdOutputCategory = {
  id: string;
  name: string;
};

export type FindPublishedProductByIdOutputRelatedProduct = {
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
  categories: FindPublishedProductByIdOutputCategory[];
  isFavorited: boolean;
};

export type FindPublishedProductByIdOutput = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  finalPrice: number;
  discountPercent: number | null;
  showOriginalPrice: boolean;
  images: FindPublishedProductByIdOutputImage[];
  categories: FindPublishedProductByIdOutputCategory[];
  relatedProducts: FindPublishedProductByIdOutputRelatedProduct[];
  canBeReviewed: boolean;
  averageRating: number | null;
  reviewCount: number;
  isFavorited: boolean;
};

const RELATED_PRODUCTS_LIMIT = 12;

export class FindPublishedProductByIdUseCase implements UseCase<
  Input,
  FindPublishedProductByIdOutput
> {
  constructor(
    private readonly productQuery: ProductQuery,
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly storageService: StorageService,
    private readonly productReviewQuery: ProductReviewQuery,
    private readonly favoriteQuery: FavoriteQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute({
    establishmentId,
    productId,
  }: Input): Promise<FindPublishedProductByIdOutput> {
    const product = await this.productQuery.findProductByEstablishmentAndId(
      Id.ensure(establishmentId),
      Id.ensure(productId),
    );

    if (!product || !product.active) {
      throw new NotFoundError(ProductErrorCodeApp.PRODUCT_NOT_FOUND);
    }

    const activePromotion = computeActivePromotion(product);

    const showRelatedProducts =
      await this.establishmentQuery.findShowRelatedProductsById(
        Id.ensure(establishmentId),
      );

    const relatedProducts =
      showRelatedProducts && product.categories.length
        ? await this.productQuery.findRelatedProducts(
            Id.ensure(establishmentId),
            {
              excludeProductId: productId,
              categoryIds: product.categories.map((category) => category.id),
              limit: RELATED_PRODUCTS_LIMIT,
            },
          )
        : [];

    const reviewableIds = [
      ...(product.canBeReviewed ? [Id.ensure(productId)] : []),
      ...relatedProducts
        .filter((item) => item.canBeReviewed)
        .map((item) => Id.ensure(item.id)),
    ];

    const ratingSummaries =
      await this.productReviewQuery.findRatingSummaries(reviewableIds);

    const mainRatingSummary = ratingSummaries.get(productId);

    let customerId: Id | undefined;

    try {
      const loggedUser = this.loggedUserService.getLoggedUser(
        Contexts.CUSTOMER,
      );
      customerId = Id.ensure(loggedUser.id);
    } catch {
      customerId = undefined;
    }

    const allProductIds = [
      Id.ensure(productId),
      ...relatedProducts.map((item) => Id.ensure(item.id)),
    ];

    const favoritedProductIds = customerId
      ? await this.favoriteQuery.findFavoritedProductIds(
          customerId,
          allProductIds,
        )
      : new Set<string>();

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      finalPrice: activePromotion?.finalPrice ?? product.price,
      discountPercent: activePromotion?.discountPercent ?? null,
      showOriginalPrice: activePromotion
        ? product.promotionShowOriginal
        : false,
      images: product.images.map((image) => ({
        id: image.id,
        position: image.position,
        imageUrl: this.storageService.getUrl(image.imagePath),
      })),
      categories: product.categories,
      canBeReviewed: product.canBeReviewed,
      averageRating: product.canBeReviewed
        ? (mainRatingSummary?.averageRating ?? 0)
        : null,
      reviewCount: product.canBeReviewed
        ? (mainRatingSummary?.reviewCount ?? 0)
        : 0,
      isFavorited: favoritedProductIds.has(productId),
      relatedProducts: relatedProducts.map((item) => {
        const itemActivePromotion = computeActivePromotion(item);
        const itemRatingSummary = ratingSummaries.get(item.id);

        return {
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          finalPrice: itemActivePromotion?.finalPrice ?? item.price,
          discountPercent: itemActivePromotion?.discountPercent ?? null,
          showOriginalPrice: itemActivePromotion
            ? item.promotionShowOriginal
            : false,
          mainImageUrl: item.mainImagePath
            ? this.storageService.getUrl(item.mainImagePath)
            : null,
          canBeReviewed: item.canBeReviewed,
          averageRating: item.canBeReviewed
            ? (itemRatingSummary?.averageRating ?? 0)
            : null,
          reviewCount: item.canBeReviewed
            ? (itemRatingSummary?.reviewCount ?? 0)
            : 0,
          categories: item.categories,
          isFavorited: favoritedProductIds.has(item.id),
        };
      }),
    };
  }
}
