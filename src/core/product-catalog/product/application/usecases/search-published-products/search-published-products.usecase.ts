import {
  ProductQuery,
  SearchPublishedProductsItem,
  SearchPublishedProductsOptions,
} from '@/core/product-catalog/product/application/queries/product.query';
import { computeActivePromotion } from '@/core/product-catalog/product/application/services/compute-active-promotion';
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
  mainImageUrl: string | null;
  categories: SearchPublishedProductsItem['categories'];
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

    return {
      ...products,
      items: products.items.map((item) => {
        const activePromotion = computeActivePromotion(item);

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
          categories: item.categories,
        };
      }),
    };
  }
}
