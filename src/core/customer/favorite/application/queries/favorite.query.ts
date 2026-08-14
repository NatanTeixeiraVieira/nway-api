import { SearchPublishedProductsItem } from '@/core/product-catalog/product/application/queries/product.query';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type FavoriteProductListItem = SearchPublishedProductsItem & {
  establishmentSlug: string;
};

export interface FavoriteQuery {
  findFavoritedProductIds(
    customerId: Id,
    productIds: Id[],
  ): Promise<Set<string>>;

  findFavoritesPaginated(
    customerId: Id,
    pagination: PaginationParams,
  ): Promise<Pagination<FavoriteProductListItem>>;

  countByCustomerId(customerId: Id): Promise<number>;
}
