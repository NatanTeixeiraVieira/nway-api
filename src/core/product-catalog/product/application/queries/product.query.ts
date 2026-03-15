import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type FindProductsPaginated = Pagination<{
  id: string;
  name: string;
  description: string;
  imagesQuantity: number;
  price: number;
  promotionType: PromotionType | null;
  promotionValue: number | null;
  promotionShowOriginal: boolean;
  promotionActive: boolean;
  mainImagePath: string;
  active: boolean;
  categories: {
    id: string;
    name: string;
  }[];
}>;

export interface ProductQuery {
  findProductsByEstablishmentPaginated(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindProductsPaginated>;
}
