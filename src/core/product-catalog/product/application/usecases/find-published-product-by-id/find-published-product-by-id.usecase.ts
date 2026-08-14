import { ProductErrorCodeApp } from '@/core/product-catalog/product/application/error/code/product-error-code-app';
import { ProductQuery } from '@/core/product-catalog/product/application/queries/product.query';
import { computeActivePromotion } from '@/core/product-catalog/product/application/services/compute-active-promotion';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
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
  mainImageUrl: string | null;
  categories: FindPublishedProductByIdOutputCategory[];
};

export type FindPublishedProductByIdOutput = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  finalPrice: number;
  discountPercent: number | null;
  images: FindPublishedProductByIdOutputImage[];
  categories: FindPublishedProductByIdOutputCategory[];
  relatedProducts: FindPublishedProductByIdOutputRelatedProduct[];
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
  ) {}

  async execute({
    establishmentId,
    productId,
  }: Input): Promise<FindPublishedProductByIdOutput> {
    const product = await this.productQuery.findProductByEstablishmentAndId(
      Id.ensure(establishmentId),
      Id.ensure(productId),
    );

    if (!product) {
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

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      finalPrice: activePromotion?.finalPrice ?? product.price,
      discountPercent: activePromotion?.discountPercent ?? null,
      images: product.images.map((image) => ({
        id: image.id,
        position: image.position,
        imageUrl: this.storageService.getUrl(image.imagePath),
      })),
      categories: product.categories,
      relatedProducts: relatedProducts.map((item) => {
        const itemActivePromotion = computeActivePromotion(item);

        return {
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          finalPrice: itemActivePromotion?.finalPrice ?? item.price,
          discountPercent: itemActivePromotion?.discountPercent ?? null,
          mainImageUrl: item.mainImagePath
            ? this.storageService.getUrl(item.mainImagePath)
            : null,
          categories: item.categories,
        };
      }),
    };
  }
}
